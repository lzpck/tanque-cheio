import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { jsonResponse, stubFetchByRoute } from "../test/fakeFetch";
import HomePage from "./HomePage";
import VehicleEditPage from "./VehicleEditPage";

const emptyStats = {
  "GET /api/vehicles/1/refuelings": [],
  "GET /api/vehicles/1/stats/summary": { averageKmPerLiter: null, lastKmPerLiter: null, averageCostPerKm: null },
  "GET /api/vehicles/1/stats/consumption": [],
  "GET /api/vehicles/1/stats/price-per-liter": [],
  "GET /api/vehicles/1/stats/monthly-spend": [],
  "GET /api/vehicles/1/stats/fuel-comparison": [],
};

describe("HomePage", () => {
  it("showsVehicleFormWhenUserHasNoVehicle", async () => {
    stubFetchByRoute({ "GET /api/vehicles": [] });
    render(<MemoryRouter><HomePage /></MemoryRouter>);

    expect(await screen.findByRole("heading", { name: "Cadastre seu carro" })).toBeInTheDocument();
  });

  it("showsDashboardWhenUserHasVehicle", async () => {
    stubFetchByRoute({
      "GET /api/vehicles": [{ id: 1, name: "Gol", plate: null, year: null, tankCapacityLiters: 50 }],
      ...emptyStats,
    });
    render(<MemoryRouter><HomePage /></MemoryRouter>);

    expect(await screen.findByRole("heading", { name: "Gol" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Cadastre seu carro" })).not.toBeInTheDocument();
  });
});

describe("HomePage editing flow", () => {
  it("showsNewTankCapacityOnDashboardAfterEditingTheVehicle", async () => {
    // O servidor falso "lembra" o carro: depois do PUT, o GET devolve o valor novo, como o
    // backend real faria. Assim o teste prova que o painel recarrega o carro ao voltar.
    let current = { id: 1, name: "Gol", plate: null, year: null, tankCapacityLiters: 40 };
    stubFetchByRoute({
      "GET /api/vehicles": () => jsonResponse([current]),
      "PUT /api/vehicles/1": (init?: RequestInit) => {
        current = { ...current, ...JSON.parse(String(init?.body)) };
        return jsonResponse(current);
      },
      ...emptyStats,
    });
    render(
      <MemoryRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/vehicle/edit" element={<VehicleEditPage />} />
        </Routes>
      </MemoryRouter>,
    );

    const user = userEvent.setup();
    expect(await screen.findByText(/Tanque de 40 L/)).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Editar carro" }));
    const tank = await screen.findByLabelText("Capacidade do tanque (litros)");
    await user.clear(tank);
    await user.type(tank, "60");
    await user.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(await screen.findByText(/Tanque de 60 L/)).toBeInTheDocument();
  });
});
