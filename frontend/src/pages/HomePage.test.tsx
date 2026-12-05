import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { stubFetchByRoute } from "../test/fakeFetch";
import HomePage from "./HomePage";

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
