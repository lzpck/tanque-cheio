import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Vehicle } from "../api/types";
import { jsonResponse, stubFetchByRoute } from "../test/fakeFetch";
import VehicleForm from "./VehicleForm";

const existing: Vehicle = { id: 7, name: "Gol", plate: "ABC1D23", year: 2015, tankCapacityLiters: 45 };

// Lê o corpo (JSON) que o formulário enviou na chamada ao "servidor falso".
function sentBody(fetchMock: ReturnType<typeof stubFetchByRoute>) {
  const init = fetchMock.mock.calls[0][1] as RequestInit;
  return JSON.parse(String(init.body));
}

describe("VehicleForm", () => {
  it("createsVehicleWithPostWhenNoInitialVehicle", async () => {
    const created: Vehicle = { id: 1, name: "Gol", plate: null, year: null, tankCapacityLiters: 50 };
    const fetchMock = stubFetchByRoute({ "POST /api/vehicles": created });
    const onSaved = vi.fn();
    render(<VehicleForm submitLabel="Salvar carro" onSaved={onSaved} />);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Nome do carro"), "Gol");
    await user.type(screen.getByLabelText("Capacidade do tanque (litros)"), "50");
    await user.click(screen.getByRole("button", { name: "Salvar carro" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(created));
    expect(sentBody(fetchMock)).toEqual({ name: "Gol", plate: null, year: null, tankCapacityLiters: 50 });
  });

  it("editsVehicleWithPutWhenInitialVehicleGiven", async () => {
    const updated: Vehicle = { ...existing, tankCapacityLiters: 55 };
    const fetchMock = stubFetchByRoute({ "PUT /api/vehicles/7": updated });
    const onSaved = vi.fn();
    render(<VehicleForm vehicle={existing} submitLabel="Salvar alterações" onSaved={onSaved} />);

    // Os campos já vêm preenchidos com o carro atual.
    expect(screen.getByLabelText("Nome do carro")).toHaveValue("Gol");
    expect(screen.getByLabelText("Capacidade do tanque (litros)")).toHaveValue(45);

    const user = userEvent.setup();
    const tank = screen.getByLabelText("Capacidade do tanque (litros)");
    await user.clear(tank);
    await user.type(tank, "55");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(updated));
    expect(sentBody(fetchMock)).toEqual({ name: "Gol", plate: "ABC1D23", year: 2015, tankCapacityLiters: 55 });
  });

  it("clearingPlateAndYearSendsNull", async () => {
    const fetchMock = stubFetchByRoute({ "PUT /api/vehicles/7": { ...existing, plate: null, year: null } });
    const onSaved = vi.fn();
    render(<VehicleForm vehicle={existing} submitLabel="Salvar alterações" onSaved={onSaved} />);

    const user = userEvent.setup();
    await user.clear(screen.getByLabelText("Placa (opcional)"));
    await user.clear(screen.getByLabelText("Ano (opcional)"));
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    // Campo vazio vira null (e não "" nem 0): é assim que o backend entende "sem placa/ano".
    expect(sentBody(fetchMock)).toMatchObject({ plate: null, year: null });
  });

  it("showsApiErrorAndKeepsValuesWhenSaveFails", async () => {
    const message = "A capacidade deve ser de pelo menos 0,01 litro";
    stubFetchByRoute({ "PUT /api/vehicles/7": () => jsonResponse({ error: message }, 400) });
    const onSaved = vi.fn();
    render(<VehicleForm vehicle={existing} submitLabel="Salvar alterações" onSaved={onSaved} />);

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    // Nada se perde: o usuário corrige e tenta de novo.
    expect(screen.getByLabelText("Nome do carro")).toHaveValue("Gol");
    expect(onSaved).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Salvar alterações" })).toBeEnabled();
  });
});
