import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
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

// O painel tem um <Link> (para editar o carro), e <Link> só funciona dentro de um roteador:
// por isso todo teste renderiza o painel dentro de um MemoryRouter.
function renderDashboard() {
  return render(<MemoryRouter><DashboardPage vehicle={vehicle} /></MemoryRouter>);
}

describe("DashboardPage", () => {
  it("showsEditLinkToVehicleEditPage", async () => {
    stubFetchByRoute(routes());
    renderDashboard();

    // O link para corrigir os dados do carro fica na placa que identifica o carro.
    const link = await screen.findByRole("link", { name: "Editar" });
    expect(link).toHaveAttribute("href", "/vehicle/edit");
  });

  it("showsEmptyStateWithoutCycles", async () => {
    stubFetchByRoute(routes());
    renderDashboard();

    // Sem ciclo de consumo, a tela ensina como começar em vez de mostrar gráficos vazios.
    expect(
      await screen.findByText(/pelo menos dois abastecimentos com tanque completo/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Consumo (km/l)" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Custo por km" })).not.toBeInTheDocument();
    // O caminho para sair do estado vazio está sempre à mão: o formulário "Novo abastecimento"
    // fica visível no topo, sem precisar clicar em um botão para abri-lo.
    expect(screen.getByRole("heading", { name: "Novo abastecimento" })).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "Novo abastecimento" })).toBeInTheDocument();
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
    renderDashboard();

    expect(await screen.findByRole("heading", { name: "Consumo (km/l)" })).toBeInTheDocument();
    // O destaque é em TEXTO (não só cor) e aparece só no ponto suspeito.
    const marks = screen.getAllByText("consumo fora da faixa");
    expect(marks).toHaveLength(1);
    expect(marks[0].closest("li")).toHaveTextContent("25/03/2026");
    expect(marks[0].closest("li")).toHaveTextContent("80,00 km/l");
  });

  it("sendsMonthsFilterWhenPeriodChanges", async () => {
    const fetchMock = stubFetchByRoute(
      routes({
        [`GET ${stats}/consumption`]: [{ date: "2026-03-10", kmPerLiter: 12, costPerKm: 0.5, outOfRange: false }],
      }),
    );
    renderDashboard();
    await screen.findByRole("heading", { name: "Consumo (km/l)" });

    await userEvent.setup().selectOptions(screen.getByLabelText("Período dos gráficos"), "Últimos 12 meses");

    await waitFor(() => {
      const urls = fetchMock.mock.calls.map(([url]) => String(url));
      expect(urls.some((u) => u.endsWith(`${stats}/consumption?months=12`))).toBe(true);
    });
    // Sem filtro, a primeira carga não leva o parâmetro.
    const urls = fetchMock.mock.calls.map(([url]) => String(url));
    expect(urls.some((u) => u.endsWith(`${stats}/consumption`))).toBe(true);
  });

  it("hidesPeriodSelectorUntilThereIsData", async () => {
    stubFetchByRoute(routes());
    renderDashboard();
    await screen.findByText(/pelo menos dois abastecimentos com tanque completo/);
    // Nada para filtrar: o seletor fica escondido.
    expect(screen.queryByLabelText("Período dos gráficos")).not.toBeInTheDocument();
  });

  it("saysNoCycleInWindowWhenHistoryExistsButPeriodIsEmpty", async () => {
    // Com ?months=12 a API não devolve ciclos, mas o histórico inteiro tem um.
    const cycle = { date: "2025-01-10", kmPerLiter: 12, costPerKm: 0.5, outOfRange: false };
    const empty = { averageKmPerLiter: null, lastKmPerLiter: null, averageCostPerKm: null };
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        const url = new URL(String(input));
        const windowed = url.search.includes("months=12");
        let body: unknown = [];
        if (url.pathname.endsWith("/stats/summary")) body = windowed ? empty : { ...empty, averageKmPerLiter: 12 };
        if (url.pathname.endsWith("/stats/consumption")) body = windowed ? [] : [cycle];
        return Promise.resolve(jsonResponse(body));
      }),
    );
    renderDashboard();
    await screen.findByRole("heading", { name: "Consumo (km/l)" });

    await userEvent.setup().selectOptions(screen.getByLabelText("Período dos gráficos"), "Últimos 12 meses");

    expect(await screen.findByText(/Nenhum ciclo nos últimos 12 meses/)).toBeInTheDocument();
    // Não é "comece a registrar": o histórico existe.
    expect(screen.queryByText(/pelo menos dois abastecimentos/)).not.toBeInTheDocument();
    // E o seletor continua à vista para voltar ao histórico inteiro.
    expect(screen.getByLabelText("Período dos gráficos")).toBeInTheDocument();
  });

  it("keepsListErrorWhenStatsSucceed", async () => {
    // A lista falha e as estatísticas dão certo: o aviso da lista não pode ser apagado.
    stubFetchByRoute(
      routes({
        "GET /api/vehicles/1/refuelings": () => jsonResponse({ error: "Falha ao listar." }, 500),
      }),
    );
    renderDashboard();

    // Espera as estatísticas chegarem (prova que o setStatsError(null) já rodou).
    await screen.findByText(/pelo menos dois abastecimentos/);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Não foi possível carregar os abastecimentos: Falha ao listar.");
  });

  it("reusesTheTopFormToEditARefueling", async () => {
    const refueling = {
      id: 9, date: "2026-03-10", odometerKm: 10000, liters: 40, totalPrice: 240,
      fuelType: "ETHANOL", station: null, fullTank: true, pricePerLiter: 6,
    };
    stubFetchByRoute(routes({ "GET /api/vehicles/1/refuelings": [refueling] }));
    renderDashboard();

    // Escolher "Editar" na tabela troca o título do mesmo formulário, que já vem preenchido;
    // "Cancelar" só existe nesse modo e devolve o formulário ao estado de novo lançamento.
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Editar abastecimento de 10/03/2026" }));
    expect(screen.getByRole("heading", { name: "Editar abastecimento" })).toBeInTheDocument();
    expect(screen.getByLabelText("Km do odômetro")).toHaveValue(10000);

    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("heading", { name: "Novo abastecimento" })).toBeInTheDocument();
    expect(screen.getByLabelText("Km do odômetro")).toHaveValue(null);
  });
});
