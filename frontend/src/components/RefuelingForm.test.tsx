import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { jsonResponse, stubFetch } from "../test/fakeFetch";
import RefuelingForm from "./RefuelingForm";

// Monta o formulário e devolve os "espiões" onSaved/onCancel, para o teste conferir se a
// tela pai foi avisada (ou não).
function renderForm() {
  const onSaved = vi.fn();
  const onCancel = vi.fn();
  render(<RefuelingForm vehicleId={1} onSaved={onSaved} onCancel={onCancel} />);
  return { onSaved, onCancel };
}

// Preenche os campos obrigatórios com valores válidos. A data usa fireEvent.change porque
// digitar tecla a tecla em <input type="date"> é frágil no jsdom.
async function fillForm(liters: string) {
  const user = userEvent.setup();
  fireEvent.change(screen.getByLabelText("Data"), { target: { value: "2026-03-10" } });
  await user.type(screen.getByLabelText("Km do odômetro"), "10000");
  await user.type(screen.getByLabelText("Litros"), liters);
  await user.type(screen.getByLabelText("Valor total (R$)"), "300");
  return user;
}

describe("RefuelingForm", () => {
  it("showsApiErrorForLitersAboveCapacity", async () => {
    // A API recusa litros acima da capacidade do tanque com 400 e uma mensagem em português.
    const message = "Os litros (80) passam da capacidade do tanque (50).";
    stubFetch(() => jsonResponse({ error: message }, 400));
    const { onSaved } = renderForm();

    const user = await fillForm("80");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    // A mensagem aparece como alerta e está LIGADA ao campo (aria-describedby), para quem
    // usa leitor de tela ouvir o erro ao focar o campo.
    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(screen.getByLabelText("Litros")).toHaveAccessibleDescription(message);
    expect(screen.getByLabelText("Litros")).toHaveAttribute("aria-invalid", "true");
    expect(onSaved).not.toHaveBeenCalled();
    // O botão volta ao normal para o usuário corrigir e tentar de novo.
    expect(screen.getByRole("button", { name: "Salvar" })).toBeEnabled();
  });

  it("submitsFullTankFlag", async () => {
    const fetchMock = stubFetch(() => jsonResponse({ id: 7 }, 201));
    const { onSaved } = renderForm();

    // Começa marcado: a maioria dos abastecimentos enche o tanque.
    const checkbox = screen.getByLabelText("Tanque completo");
    expect(checkbox).toBeChecked();

    const user = await fillForm("40");
    await user.click(checkbox); // desmarca: foi um abastecimento parcial
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/api\/vehicles\/1\/refuelings$/);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({
      date: "2026-03-10",
      odometerKm: 10000,
      liters: 40,
      totalPrice: 300,
      fuelType: "GASOLINE",
      station: null,
      fullTank: false,
    });
  });

  it("showsSavingLabelWhileSubmitting", async () => {
    let finish!: (r: Response) => void;
    stubFetch(() => new Promise<Response>((resolve) => (finish = resolve)));
    const { onSaved } = renderForm();

    const user = await fillForm("40");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    expect(screen.getByRole("button", { name: "Salvando…" })).toBeDisabled();
    finish(jsonResponse({ id: 1 }, 201));
    // Ao dar certo, o formulário avisa a tela pai (que o fecha); ele mesmo não se "destrava".
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
  });
});
