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
    const link = await screen.findByRole("link", { name: "Editar carro" });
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
    const marks = screen.getAllByText("fora da faixa", { selector: "strong" });
    expect(marks).toHaveLength(1);
    expect(marks[0].closest("li")).toHaveTextContent("25/03/2026");
    expect(marks[0].closest("li")).toHaveTextContent("80,00 km/l");
    // A média do servidor inclui o ciclo suspeito, e a tela avisa isso em vez de calar.
    expect(screen.getByText(/As médias incluem 1 ciclo fora da faixa/)).toBeInTheDocument();
    // Plural de gente, não "ciclo(s)".
    expect(screen.getByText(/2 ciclos de consumo/)).toBeInTheDocument();
  });

  it("opensTheRefuelingToReviewWhenAnOutOfRangeCycleIsClicked", async () => {
    stubFetchByRoute(
      routes({
        "GET /api/vehicles/1/refuelings": [
          { id: 7, date: "2026-03-25", odometerKm: 1000, liters: 10, totalPrice: 60, fuelType: "GASOLINE", station: null, fullTank: true, pricePerLiter: 6 },
        ],
        [`GET ${stats}/summary`]: { averageKmPerLiter: 80, lastKmPerLiter: 80, averageCostPerKm: 0.07 },
        [`GET ${stats}/consumption`]: [{ date: "2026-03-25", kmPerLiter: 80, costPerKm: 0.07, outOfRange: true }],
      }),
    );
    renderDashboard();
    await screen.findByRole("heading", { name: "Consumo (km/l)" });
    await screen.findByText("25/03/2026", { selector: "td" }); // a lista já chegou

    // Os dois botões (na leitura e na lista) levam ao mesmo abastecimento.
    await userEvent.setup().click(screen.getAllByRole("button", { name: "Conferir abastecimento de 25/03/2026" })[0]);

    expect(await screen.findByRole("heading", { name: "Editar abastecimento" })).toBeInTheDocument();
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
    expect(alert).toHaveTextContent("Os abastecimentos não carregaram. Falha ao listar.");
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

  it("confirmsTheSaveAndCitesTheNewCycleOnceStatsReload", async () => {
    // Antes de salvar não há ciclo; depois do POST, as estatísticas passam a ter um.
    let saved = false;
    stubFetchByRoute(
      routes({
        "POST /api/vehicles/1/refuelings": () => {
          saved = true;
          return jsonResponse({ id: 1 }, 201);
        },
        [`GET ${stats}/consumption`]: () =>
          jsonResponse(saved ? [{ date: "2026-03-25", kmPerLiter: 12.4, costPerKm: 0.5, outOfRange: false }] : []),
        [`GET ${stats}/summary`]: () =>
          jsonResponse({ averageKmPerLiter: saved ? 12.4 : null, lastKmPerLiter: null, averageCostPerKm: null }),
      }),
    );
    renderDashboard();
    await screen.findByText(/pelo menos dois abastecimentos/);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Km do odômetro"), "1000");
    await user.type(screen.getByLabelText("Litros"), "40");
    await user.type(screen.getByLabelText("Valor total (R$)"), "240");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    // A região de status anuncia o salvamento E o resultado, que chega com o recálculo.
    const status = screen.getByRole("status", { name: "" });
    await waitFor(() => expect(status).toHaveTextContent("Abastecimento salvo. Último ciclo: 12,40 km/l."));

    // Ao começar o próximo lançamento, o aviso antigo some (não fica um 12,40 velho na tela).
    await user.type(screen.getByLabelText("Km do odômetro"), "1");
    expect(status).toBeEmptyDOMElement();
  });

  it("tellsWhichPeriodAppliesInsideCostsAndComparisons", async () => {
    stubFetchByRoute(
      routes({
        [`GET ${stats}/monthly-spend`]: [{ month: "2026-03", total: 240 }],
      }),
    );
    renderDashboard();

    // O seletor fica no painel de consumo; o bloco de custos só diz qual período está valendo.
    expect(await screen.findByText(/Período dos gráficos: todo o histórico/)).toBeInTheDocument();
    await userEvent.setup().selectOptions(screen.getByLabelText("Período dos gráficos"), "12");
    expect(await screen.findByText(/Período dos gráficos: últimos 12 meses/)).toBeInTheDocument();
  });

  it("keepsTheConsumptionValuesCollapsedUnlessACycleIsOutOfRange", async () => {
    stubFetchByRoute(
      routes({
        [`GET ${stats}/summary`]: { averageKmPerLiter: 12, lastKmPerLiter: 12, averageCostPerKm: 0.5 },
        [`GET ${stats}/consumption`]: [{ date: "2026-03-10", kmPerLiter: 12, costPerKm: 0.5, outOfRange: false }],
      }),
    );
    renderDashboard();
    await screen.findByRole("heading", { name: "Consumo (km/l)" });

    // Sem aviso, a lista repetiria o gráfico e o resumo: começa recolhida.
    const details = screen.getAllByText("Valores do gráfico")[0].closest("details");
    expect(details).not.toHaveAttribute("open");
  });

  it("opensTheConsumptionValuesByItselfWhenACycleIsOutOfRange", async () => {
    stubFetchByRoute(
      routes({
        [`GET ${stats}/summary`]: { averageKmPerLiter: 80, lastKmPerLiter: 80, averageCostPerKm: 0.07 },
        [`GET ${stats}/consumption`]: [{ date: "2026-03-25", kmPerLiter: 80, costPerKm: 0.07, outOfRange: true }],
      }),
    );
    renderDashboard();
    await screen.findByRole("heading", { name: "Consumo (km/l)" });

    // É na lista que moram o aviso por data e o botão de revisar: ela abre sozinha.
    expect(screen.getAllByText("Valores do gráfico")[0].closest("details")).toHaveAttribute("open");
  });

  it("doesNotCiteTheCycleWhenSavingChangedNothingInTheConsumption", async () => {
    // Já existe um ciclo e o salvamento NÃO cria outro (ex.: abastecimento parcial).
    stubFetchByRoute(
      routes({
        "POST /api/vehicles/1/refuelings": () => jsonResponse({ id: 2 }, 201),
        [`GET ${stats}/consumption`]: [{ date: "2026-03-10", kmPerLiter: 12, costPerKm: 0.5, outOfRange: false }],
        [`GET ${stats}/summary`]: { averageKmPerLiter: 12, lastKmPerLiter: 12, averageCostPerKm: 0.5 },
      }),
    );
    renderDashboard();
    await screen.findByRole("heading", { name: "Consumo (km/l)" });

    const user = userEvent.setup();
    await user.type(screen.getByLabelText("Km do odômetro"), "1000");
    await user.type(screen.getByLabelText("Litros"), "10");
    await user.type(screen.getByLabelText("Valor total (R$)"), "60");
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    // Confirma o salvamento, mas não cita um km/l que esse lançamento não produziu.
    await waitFor(() => expect(screen.getByText(/Abastecimento salvo\./)).toBeInTheDocument());
    expect(screen.queryByText(/Último ciclo:/)).not.toBeInTheDocument();
  });

  it("returnsFocusToTheKmFieldAfterSavingAnEdit", async () => {
    const refueling = {
      id: 9, date: "2026-03-10", odometerKm: 10000, liters: 40, totalPrice: 240,
      fuelType: "GASOLINE", station: null, fullTank: true, pricePerLiter: 6,
    };
    stubFetchByRoute(
      routes({
        "GET /api/vehicles/1/refuelings": [refueling],
        "PUT /api/vehicles/1/refuelings/9": () => jsonResponse(refueling),
      }),
    );
    renderDashboard();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Editar abastecimento de 10/03/2026" }));
    await user.click(screen.getByRole("button", { name: "Salvar" }));

    // O botão Salvar some junto com a edição: o foco não pode cair no corpo da página.
    await waitFor(() => expect(screen.getByLabelText("Km do odômetro")).toHaveFocus());
    expect(screen.getByRole("heading", { name: "Novo abastecimento" })).toBeInTheDocument();
  });

  it("marksTheOutOfRangeRowInTheTableUsingTheWholeHistory", async () => {
    stubFetchByRoute(
      routes({
        "GET /api/vehicles/1/refuelings": [
          { id: 7, date: "2026-03-25", odometerKm: 1000, liters: 10, totalPrice: 60, fuelType: "GASOLINE", station: null, fullTank: true, pricePerLiter: 6 },
        ],
        [`GET ${stats}/summary`]: { averageKmPerLiter: 80, lastKmPerLiter: 80, averageCostPerKm: 0.07 },
        [`GET ${stats}/consumption`]: [{ date: "2026-03-25", kmPerLiter: 80, costPerKm: 0.07, outOfRange: true }],
      }),
    );
    renderDashboard();

    const row = (await screen.findByText("25/03/2026", { selector: "td" })).closest("tr")!;
    await waitFor(() => expect(row).toHaveTextContent("fora da faixa"));
  });

  it("offersToRetryWhenTheListFailsToLoad", async () => {
    let calls = 0;
    stubFetchByRoute(
      routes({
        "GET /api/vehicles/1/refuelings": () => (++calls === 1 ? jsonResponse({ error: "Falha ao listar." }, 500) : jsonResponse([])),
      }),
    );
    renderDashboard();

    await clickRetry();
    // Depois de "Tentar de novo" a lista carrega e o alerta some.
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
    expect(calls).toBe(2);
  });
});

async function clickRetry() {
  await userEvent.setup().click(await screen.findByRole("button", { name: "Tentar de novo" }));
}
