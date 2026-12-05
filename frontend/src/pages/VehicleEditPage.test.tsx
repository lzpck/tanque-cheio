import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { Vehicle } from "../api/types";
import { jsonResponse, stubFetchByRoute } from "../test/fakeFetch";
import VehicleEditPage from "./VehicleEditPage";

const vehicle: Vehicle = { id: 1, name: "Gol", plate: "ABC1D23", year: 2018, tankCapacityLiters: 40 };

// Monta só as duas rotas que importam: a de edição e a "casa" (um texto marcador no lugar do
// painel), para o teste enxergar se a tela navegou para lá.
function renderEditPage() {
  render(
    <MemoryRouter initialEntries={["/vehicle/edit"]}>
      <Routes>
        <Route path="/vehicle/edit" element={<VehicleEditPage />} />
        <Route path="/" element={<p>PAINEL</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("VehicleEditPage", () => {
  it("showsFormFilledWithCurrentVehicle", async () => {
    stubFetchByRoute({ "GET /api/vehicles": [vehicle] });
    renderEditPage();

    expect(await screen.findByRole("heading", { name: "Editar carro" })).toBeInTheDocument();
    expect(screen.getByLabelText("Capacidade do tanque (litros)")).toHaveValue(40);
  });

  it("savingReturnsToHome", async () => {
    stubFetchByRoute({
      "GET /api/vehicles": [vehicle],
      "PUT /api/vehicles/1": { ...vehicle, tankCapacityLiters: 60 },
    });
    renderEditPage();

    const user = userEvent.setup();
    const tank = await screen.findByLabelText("Capacidade do tanque (litros)");
    await user.clear(tank);
    await user.type(tank, "60");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(await screen.findByText("PAINEL")).toBeInTheDocument();
  });

  it("redirectsToHomeWhenUserHasNoVehicle", async () => {
    stubFetchByRoute({ "GET /api/vehicles": [] });
    renderEditPage();

    expect(await screen.findByText("PAINEL")).toBeInTheDocument();
  });

  it("showsErrorWhenLoadingFails", async () => {
    stubFetchByRoute({ "GET /api/vehicles": () => jsonResponse({ error: "Falhou ao carregar" }, 500) });
    renderEditPage();

    expect(await screen.findByRole("alert")).toHaveTextContent("Falhou ao carregar");
    await waitFor(() => expect(screen.queryByText("PAINEL")).not.toBeInTheDocument());
  });
});
