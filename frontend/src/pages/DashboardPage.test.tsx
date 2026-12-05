import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { Vehicle } from "../api/types";
import { jsonResponse, stubFetchByRoute } from "../test/fakeFetch";
import DashboardPage from "./DashboardPage";

const vehicle: Vehicle = { id: 1, name: "Gol", plate: "ABC1D23", year: 2018, tankCapacityLiters: 50 };
const stats = "/api/vehicles/1/stats";

// Respostas "sem nada" para todas as rotas do painel; cada teste troca só o que importa.
function routes(overrides: Record<string, unknown> = {}) {
  return {
    "GET /api/vehicles/1/refuelings": [],
    [`GET ${stats}/summary`]: { averageKmPerLiter: null, lastKmPerLiter: null, averageCostPerKm: null },
    [`GET ${stats}/consumption`]: [],
    [`GET ${stats}/price-per-liter`]: [],
    [`GET ${stats}/monthly-spend`]: [],
    [`GET ${stats}/fuel-comparison`]: [],
    ...overrides,
  };
}

describe("DashboardPage", () => {
  it("showsEmptyStateWithoutCycles", async () => {
    stubFetchByRoute(routes());
    render(<DashboardPage vehicle={vehicle} />);

    // Sem ciclo de consumo, a tela ensina como começar em vez de mostrar gráficos vazios.
    expect(
      await screen.findByText(/pelo menos dois abastecimentos com tanque completo/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Consumo (km/l)" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Custo por km" })).not.toBeInTheDocument();
    // O caminho para sair do estado vazio continua à mão.
    expect(screen.getByRole("button", { name: "Novo abastecimento" })).toBeInTheDocument();
  });

  it("marksOutOfRangePoint", async () => {
    stubFetchByRoute(
      routes({
        [`GET ${stats}/summary`]: { averageKmPerLiter: 12, lastKmPerLiter: 80, averageCostPerKm: 0.5 },
        [`GET ${stats}/consumption`]: [
          { date: "2026-03-10", kmPerLiter: 12, costPerKm: 0.5, outOfRange: false },
          { date: "2026-03-25", kmPerLiter: 80, costPerKm: 0.07, outOfRange: true },
        ],
      }),
    );
    render(<DashboardPage vehicle={vehicle} />);

    expect(await screen.findByRole("heading", { name: "Consumo (km/l)" })).toBeInTheDocument();
    // O destaque é em TEXTO (não só cor) e aparece só no ponto suspeito.
    const marks = screen.getAllByText("consumo fora da faixa");
    expect(marks).toHaveLength(1);
    expect(marks[0].closest("li")).toHaveTextContent("25/03/2026");
    expect(marks[0].closest("li")).toHaveTextContent("80,00 km/l");
  });

  it("sendsMonthsFilterWhenPeriodChanges", async () => {
    const fetchMock = stubFetchByRoute(routes());
    render(<DashboardPage vehicle={vehicle} />);
    await screen.findByText(/pelo menos dois abastecimentos/);

    await userEvent.setup().selectOptions(screen.getByLabelText("Período"), "Últimos 12 meses");

    await screen.findByText(/pelo menos dois abastecimentos/);
    const urls = fetchMock.mock.calls.map(([url]) => String(url));
    expect(urls.some((u) => u.endsWith(`${stats}/consumption?months=12`))).toBe(true);
    // Sem filtro, a primeira carga não leva o parâmetro.
    expect(urls.some((u) => u.endsWith(`${stats}/consumption`))).toBe(true);
  });

  it("keepsListErrorWhenStatsSucceed", async () => {
    // A lista falha e as estatísticas dão certo: o aviso da lista não pode ser apagado.
    stubFetchByRoute(
      routes({
        "GET /api/vehicles/1/refuelings": () => jsonResponse({ error: "Falha ao listar." }, 500),
      }),
    );
    render(<DashboardPage vehicle={vehicle} />);

    // Espera as estatísticas chegarem (prova que o setStatsError(null) já rodou).
    await screen.findByText(/pelo menos dois abastecimentos/);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Não foi possível carregar os abastecimentos: Falha ao listar.");
  });
});
