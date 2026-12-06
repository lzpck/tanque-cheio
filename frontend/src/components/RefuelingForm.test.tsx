import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Refueling } from "../api/types";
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

  it("limitsTheDateFieldToToday", () => {
    renderForm();
    // Mesmo cálculo do formulário (relógio local, formato AAAA-MM-DD).
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    expect(screen.getByLabelText("Data")).toHaveAttribute("max", today);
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
    // Ao dar certo, o formulário avisa a tela pai e já volta ao normal para o próximo lançamento.
    await waitFor(() => expect(onSaved).toHaveBeenCalled());
  });

  // O abastecimento mais recente serve de referência para o próximo lançamento.
  const previous: Refueling = {
    id: 9, date: "2026-02-20", odometerKm: 45230, liters: 38, totalPrice: 228,
    fuelType: "ETHANOL", station: "Posto Central", fullTank: true, pricePerLiter: 6,
  };

  it("showsTheLastKmAsAHintAndPrefillsFuelAndStation", () => {
    render(<RefuelingForm vehicleId={1} previous={previous} onSaved={vi.fn()} />);

    // A dica deixa a pessoa notar na hora um km digitado errado (4523 em vez de 45230).
    expect(screen.getByLabelText("Km do odômetro")).toHaveAccessibleDescription("Último km: 45230 em 20/02/2026");
    // Combustível e posto vêm do último abastecimento: quem abastece no mesmo lugar não redigita.
    expect(screen.getByLabelText("Combustível")).toHaveValue("ETHANOL");
    expect(screen.getByLabelText("Posto (opcional)")).toHaveValue("Posto Central");
  });

  it("doesNotShowTheLastKmHintWhenEditing", () => {
    render(<RefuelingForm vehicleId={1} previous={previous} refueling={previous} onSaved={vi.fn()} />);

    // Ao editar, "último km" seria enganoso (o abastecimento editado pode ser o próprio último).
    expect(screen.queryByText(/Último km/)).not.toBeInTheDocument();
  });

  it("clearsItselfAfterSavingKeepingFuelAndStationAndFocusesKm", async () => {
    stubFetch(() => jsonResponse({ id: 10 }, 201));
    const onSaved = vi.fn();
    render(<RefuelingForm vehicleId={1} previous={previous} onSaved={onSaved} />);

    const user = await fillForm("40");
    await user.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSaved).toHaveBeenCalled());

    // Os dados que mudam a cada abastecimento voltam vazios; o foco já espera o próximo km...
    expect(screen.getByLabelText("Km do odômetro")).toHaveValue(null);
    expect(screen.getByLabelText("Litros")).toHaveValue(null);
    expect(screen.getByLabelText("Km do odômetro")).toHaveFocus();
    // ...e o que costuma se repetir (combustível, posto, tanque completo) fica como estava.
    expect(screen.getByLabelText("Combustível")).toHaveValue("ETHANOL");
    expect(screen.getByLabelText("Posto (opcional)")).toHaveValue("Posto Central");
    expect(screen.getByLabelText("Tanque completo")).toBeChecked();
  });

  it("keepsTheValuesWhenEditingAfterSaving", async () => {
    stubFetch(() => jsonResponse({ id: 9 }, 200));
    const onSaved = vi.fn();
    render(<RefuelingForm vehicleId={1} refueling={previous} onSaved={onSaved} />);
    const user = userEvent.setup();

    await user.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() => expect(onSaved).toHaveBeenCalled());

    // Na edição o formulário NÃO se limpa: quem fecha a edição é a tela pai.
    expect(screen.getByLabelText("Km do odômetro")).toHaveValue(45230);
  });

  it("appliesTheLateArrivingPreviousWithoutWipingWhatWasTyped", async () => {
    // A lista de abastecimentos demora: o formulário já está na tela e a pessoa já digitou.
    const { rerender } = render(<RefuelingForm vehicleId={1} onSaved={vi.fn()} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Km do odômetro"), "1234");

    rerender(<RefuelingForm vehicleId={1} previous={previous} onSaved={vi.fn()} />);

    // Combustível e posto são preenchidos, e o km digitado continua lá (nada foi remontado).
    expect(screen.getByLabelText("Combustível")).toHaveValue("ETHANOL");
    expect(screen.getByLabelText("Posto (opcional)")).toHaveValue("Posto Central");
    expect(screen.getByLabelText("Km do odômetro")).toHaveValue(1234);
  });

  it("neverOverridesFuelOrStationTheUserAlreadyChanged", async () => {
    const { rerender } = render(<RefuelingForm vehicleId={1} onSaved={vi.fn()} />);
    const user = userEvent.setup();
    await user.selectOptions(screen.getByLabelText("Combustível"), "DIESEL");

    rerender(<RefuelingForm vehicleId={1} previous={previous} onSaved={vi.fn()} />);

    expect(screen.getByLabelText("Combustível")).toHaveValue("DIESEL"); // escolha dela vence
    expect(screen.getByLabelText("Posto (opcional)")).toHaveValue("Posto Central"); // o que ela não tocou segue o último
  });
});
