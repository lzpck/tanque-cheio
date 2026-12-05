import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/client";
import type {
  ConsumptionPoint,
  FuelComparison,
  MonthlySpend,
  PricePoint,
  Refueling,
  Summary,
  Vehicle,
} from "../api/types";
import ConsumptionChart from "../charts/ConsumptionChart";
import CostPerKmChart from "../charts/CostPerKmChart";
import FuelComparisonChart from "../charts/FuelComparisonChart";
import MonthlySpendChart from "../charts/MonthlySpendChart";
import PricePerLiterChart from "../charts/PricePerLiterChart";
import RefuelingForm from "../components/RefuelingForm";
import RefuelingTable from "../components/RefuelingTable";
import { formatNumber } from "../format";
import { compareMostRecentFirst } from "../refuelingOrder";

// Tudo que o painel mostra vem de endpoints de estatística do backend. O front NÃO recalcula
// consumo, preço por litro etc.: só desenha o que chegou. Assim a regra de negócio fica em
// um lugar só (testada no backend) e a tela não pode discordar dele.
interface Stats {
  summary: Summary;
  consumption: ConsumptionPoint[];
  pricePerLiter: PricePoint[];
  monthlySpend: MonthlySpend[];
  fuelComparison: FuelComparison[];
}

type Period = "all" | "12";

// O formulário de abastecimento fica SEMPRE visível no topo (registrar vem antes de analisar).
// Este estado só diz o que ele está tratando: um abastecimento novo (null) ou um existente
// que a pessoa mandou editar. Editar reaproveita o mesmo formulário, no mesmo lugar.

export default function DashboardPage({ vehicle }: { vehicle: Vehicle }) {
  const [period, setPeriod] = useState<Period>("all");
  const [stats, setStats] = useState<Stats | null>(null);
  const [refuelings, setRefuelings] = useState<Refueling[] | null>(null);
  // Datas dos ciclos fora da faixa, para marcar a linha na tabela. Vem do histórico INTEIRO
  // (sem filtro de período), porque a tabela também mostra tudo.
  const [outOfRangeDates, setOutOfRangeDates] = useState<ReadonlySet<string>>(() => new Set());
  // Um estado de erro POR requisição: se os dois efeitos dividissem um só, o sucesso de um
  // (setError(null)) apagaria a mensagem de falha do outro e a tela ficaria muda.
  const [statsError, setStatsError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Refueling | null>(null);
  // Aviso de que o lançamento deu certo. "ready" fica true quando as estatísticas JÁ foram
  // recarregadas depois do salvamento, e só então o aviso cita o consumo do último ciclo
  // (antes disso o número ainda seria o antigo).
  // `before` guarda "quantos ciclos e qual o último" no momento de salvar: só citamos o consumo
  // se isso mudou, senão o número pareceria resultado de um salvamento que não o alterou.
  const [saved, setSaved] = useState<{ kind: "created" | "updated"; ready: boolean; before: string } | null>(null);
  // Depois de salvar uma EDIÇÃO o botão focado some da tela; este ref pede para devolver o
  // foco ao primeiro campo do formulário novo (senão o foco cai no corpo da página).
  const focusAfterEdit = useRef(false);
  const registerRef = useRef<HTMLElement>(null);
  // "Custos e comparações" são quatro gráficos de apoio. No celular a página ficaria enorme,
  // então ali começam recolhidos (um toque abre); no computador começam abertos. O jsdom dos
  // testes não tem matchMedia, por isso a checagem de existência.
  const [moreOpen, setMoreOpen] = useState(
    () => typeof window.matchMedia !== "function" || !window.matchMedia("(max-width: 30rem)").matches,
  );
  // Contador que, ao mudar, manda recarregar os dados (depois de salvar ou excluir).
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  // O filtro de período é o parâmetro ?months=N; sem ele, a API usa todo o histórico.
  const query = period === "12" ? "?months=12" : "";
  const base = `/api/vehicles/${vehicle.id}`;

  // Estatísticas: recarregam quando muda o período, o carro ou há um abastecimento novo.
  // As cinco chamadas saem juntas (Promise.all) para a tela não esperar uma por uma.
  useEffect(() => {
    let cancelled = false; // descarta resposta atrasada de um período que já foi trocado
    Promise.all([
      apiFetch<Summary>(`${base}/stats/summary${query}`),
      apiFetch<ConsumptionPoint[]>(`${base}/stats/consumption${query}`),
      apiFetch<PricePoint[]>(`${base}/stats/price-per-liter${query}`),
      apiFetch<MonthlySpend[]>(`${base}/stats/monthly-spend${query}`),
      apiFetch<FuelComparison[]>(`${base}/stats/fuel-comparison${query}`),
    ])
      .then(([summary, consumption, pricePerLiter, monthlySpend, fuelComparison]) => {
        if (cancelled) return;
        setStats({ summary, consumption, pricePerLiter, monthlySpend, fuelComparison });
        setStatsError(null);
        setSaved((current) => (current ? { ...current, ready: true } : current));
      })
      .catch((e: unknown) => {
        if (!cancelled) setStatsError(e instanceof Error ? e.message : "Erro inesperado.");
      });
    return () => {
      cancelled = true;
    };
  }, [base, query, reloadKey]);

  // A lista de abastecimentos sempre mostra tudo, independente do período dos gráficos.
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiFetch<Refueling[]>(`${base}/refuelings`),
      // As marcas da tabela são um enfeite útil, não essencial: se esta chamada falhar, a lista
      // aparece do mesmo jeito, só sem as marcas de "fora da faixa".
      apiFetch<ConsumptionPoint[]>(`${base}/stats/consumption`).catch((): ConsumptionPoint[] => []),
    ])
      .then(([list, cycles]) => {
        if (!cancelled) {
          setRefuelings(list);
          setOutOfRangeDates(new Set(cycles.filter((c) => c.outOfRange).map((c) => c.date)));
          setListError(null);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) setListError(e instanceof Error ? e.message : "Erro inesperado.");
      });
    return () => {
      cancelled = true;
    };
  }, [base, reloadKey]);

  async function deleteRefueling(refueling: Refueling) {
    setDeleteError(null);
    setSaved(null); // o aviso de "salvo" não vale depois de excluir
    try {
      await apiFetch(`${base}/refuelings/${refueling.id}`, { method: "DELETE" });
      reload();
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Erro inesperado.");
      throw e; // avisa a tabela de que falhou
    }
  }

  // Novo abastecimento: o próprio formulário se limpa e mantém combustível e posto. Edição:
  // fechamos a edição, e a troca da key abaixo monta de novo o formulário de lançamento.
  function handleSaved() {
    const cycles = stats?.consumption ?? [];
    setSaved({
      kind: editing ? "updated" : "created",
      ready: false,
      before: `${cycles.length}|${cycles[cycles.length - 1]?.date ?? ""}`,
    });
    focusAfterEdit.current = editing !== null;
    setEditing(null);
    reload();
  }

  // O abastecimento mais recente (por data e, no mesmo dia, pelo km) é a referência do
  // formulário: dá a dica "Último km" e os valores iniciais de combustível e posto.
  const latest = refuelings?.reduce<Refueling | undefined>(
    (best, r) => (!best || compareMostRecentFirst(r, best) < 0 ? r : best),
    undefined,
  );

  // Ao clicar em "Editar" na tabela (lá embaixo), leva a pessoa até o formulário do topo e
  // põe o cursor no primeiro campo, senão ela não perceberia que o formulário mudou.
  useEffect(() => {
    if (editing === null) {
      if (focusAfterEdit.current) {
        focusAfterEdit.current = false;
        registerRef.current?.querySelector<HTMLElement>("#refueling-odometer")?.focus();
      }
      return;
    }
    setSaved(null); // começou outra edição: o aviso do salvamento anterior já não vale
    registerRef.current?.scrollIntoView?.({ block: "start" });
    registerRef.current?.querySelector<HTMLElement>("input")?.focus();
  }, [editing]);

  // O ponto do gráfico guarda a data do abastecimento de tanque completo que FECHOU o ciclo.
  // Conferir = abrir esse abastecimento no formulário de edição (o mesmo do botão "Editar").
  function reviewCycle(date: string) {
    const target = refuelings?.find((r) => r.date === date && r.fullTank);
    if (target) setEditing(target);
  }

  const hasCycles = stats !== null && stats.consumption.length > 0;
  // Aviso curto de sucesso. Quando o consumo já foi recalculado, diz o resultado do ciclo mais
  // recente: é a resposta que a pessoa procura logo depois de salvar.
  const lastCycle = stats !== null && stats.consumption.length > 0 ? stats.consumption[stats.consumption.length - 1] : null;
  let savedText: string | null = null;
  if (saved) {
    savedText = saved.kind === "created" ? "Abastecimento salvo." : "Abastecimento atualizado.";
    const after = `${stats?.consumption.length ?? 0}|${lastCycle?.date ?? ""}`;
    if (saved.ready && lastCycle && after !== saved.before) {
      savedText += ` Último ciclo: ${formatNumber(lastCycle.kmPerLiter)} km/l${lastCycle.outOfRange ? ", fora da faixa que você configurou" : ""}.`;
    }
  }
  const plateMeta = [vehicle.year, `Tanque de ${formatNumber(vehicle.tankCapacityLiters, 0)} L`]
    .filter((part) => part !== null && part !== "")
    .join(" · ");

  // O seletor de período mora no cabeçalho do bloco de consumo (começo da zona de análise).
  // Fica escondido enquanto não há nada para filtrar; se a pessoa já escolheu "12 meses" ele
  // continua à vista, para ela poder voltar ao histórico inteiro.
  const showPeriod =
    stats !== null &&
    (hasCycles || period !== "all" || stats.pricePerLiter.length > 0 || stats.monthlySpend.length > 0);
  const periodControl = showPeriod ? (
    <div className="period">
      <label htmlFor="period">Período dos gráficos</label>
      <select id="period" value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
        <option value="all">Todo o histórico</option>
        <option value="12">Últimos 12 meses</option>
      </select>
    </div>
  ) : null;

  return (
    <main className="page">
      {/* A placa do carro identifica o veículo: reutiliza a peça .plate (sem a gota, que é só
          da marca na entrada). O nome é o h1 da tela. */}
      <section className="plate vehicle-plate" aria-label="Seu carro">
        <div className="plate__band">
          <span className="vehicle-plate__meta">{plateMeta}</span>
          {/* Corrigir os dados do carro (ex.: tamanho do tanque). Reusa a cara do link da barra
              superior, que já é branco sobre azul. */}
          <Link className="topbar__link" to="/vehicle/edit">Editar carro</Link>
        </div>
        <div className="vehicle-plate__body">
          <h1 className="vehicle-plate__name plate__characters">{vehicle.name}</h1>
          {vehicle.plate && <p className="vehicle-plate__id plate__characters">{vehicle.plate}</p>}
        </div>
      </section>

      {statsError && (
        <p role="alert" className="alert">
          As estatísticas não carregaram. {statsError}{" "}
          <button type="button" className="link-button link-button--alert" onClick={reload}>Tentar de novo</button>
        </p>
      )}

      {/* Registro primeiro: o formulário nunca fica escondido atrás de um botão. */}
      <section className="panel" ref={registerRef}>
        <div className="panel__head">
          <h2 className="panel__title">{editing ? "Editar abastecimento" : "Novo abastecimento"}</h2>
        </div>
        <RefuelingForm
          // key faz o React criar um formulário NOVO ao trocar de abastecimento, em vez de
          // reaproveitar o estado (campos digitados) do anterior. Combustível e posto iniciais
          // chegam depois, por efeito dentro do formulário (sem remontar e sem apagar o que já foi digitado).
          key={editing ? `edit-${editing.id}` : "new"}
          vehicleId={vehicle.id}
          refueling={editing ?? undefined}
          previous={latest}
          onSaved={handleSaved}
          onInput={() => setSaved(null)}
          onCancel={editing ? () => setEditing(null) : undefined}
        />
        {/* A região de status existe desde o início: leitor de tela só anuncia mudanças em uma
            região que já estava na página. */}
        <div role="status" className="saved-note">
          {savedText && <p className="notice">{savedText}</p>}
        </div>
      </section>

      {stats === null && !statsError && <p className="loading" role="status">Calculando seu consumo…</p>}

      {stats !== null && hasCycles && (
        <ConsumptionChart
          points={stats.consumption}
          averageKmPerLiter={stats.summary.averageKmPerLiter}
          averageCostPerKm={stats.summary.averageCostPerKm}
          headerExtra={periodControl}
          onReview={reviewCycle}
        />
      )}

      {/* Sem ciclo não há o que desenhar: em vez de gráficos vazios, explicamos como começar. */}
      {stats !== null && !hasCycles && (
        <section className="panel">
          <div className="panel__head">
            <h2 className="panel__title">Seu consumo</h2>
            {periodControl}
          </div>
          {period === "12" ? (
            // Há histórico, mas nenhum ciclo dentro da janela escolhida: não é "comece agora".
            <p className="empty">
              Nenhum ciclo nos últimos 12 meses. Escolha "Todo o histórico" para ver os ciclos anteriores.
            </p>
          ) : (
            <p className="empty">
              Ainda não há consumo para mostrar. Para calcular o consumo, registre pelo menos dois
              abastecimentos com tanque completo (marque "Tanque completo" ao encher o tanque até o fim).
            </p>
          )}
        </section>
      )}

      <section className="panel">
        <div className="panel__head">
          <h2 className="panel__title">Abastecimentos</h2>
        </div>
        {deleteError && (
          <p role="alert" className="alert">{deleteError}</p>
        )}
        {listError && (
          <p role="alert" className="alert">
            Os abastecimentos não carregaram. {listError}{" "}
            <button type="button" className="link-button link-button--alert" onClick={reload}>Tentar de novo</button>
          </p>
        )}
        {refuelings === null && !listError && <p className="loading" role="status">Carregando seus abastecimentos…</p>}
        {refuelings !== null && (
          <RefuelingTable
            refuelings={refuelings}
            outOfRangeDates={outOfRangeDates}
            onEdit={(r) => setEditing(r)}
            onDelete={deleteRefueling}
          />
        )}
      </section>

      {/* Os demais gráficos, em grade. O período (seletor no bloco de consumo) vale para todos. */}
      {stats !== null && (
        <details className="more" open={moreOpen} onToggle={(e) => setMoreOpen(e.currentTarget.open)}>
          <summary>
            <h2 className="panel__title">Custos e comparações</h2>
          </summary>
          {!hasCycles && stats.pricePerLiter.length === 0 && stats.monthlySpend.length === 0 && (
            <p className="loading">Os gráficos de custo, preço e gasto aparecem aqui depois dos primeiros abastecimentos.</p>
          )}
          {/* O seletor mora no painel de consumo; aqui dizemos qual período está valendo, para
              quem abriu só este bloco não se perguntar por que o gráfico mudou. */}
          {showPeriod && (
            <p className="period-note">
              Período dos gráficos: {period === "12" ? "últimos 12 meses" : "todo o histórico"}. Para mudar, use o
              seletor no painel de consumo.
            </p>
          )}
          <div className="charts-grid">
            {hasCycles && <CostPerKmChart points={stats.consumption} />}
            {stats.pricePerLiter.length > 0 && <PricePerLiterChart points={stats.pricePerLiter} />}
            {stats.monthlySpend.length > 0 && <MonthlySpendChart months={stats.monthlySpend} />}
            {hasCycles && stats.fuelComparison.length > 0 && <FuelComparisonChart fuels={stats.fuelComparison} />}
          </div>
        </details>
      )}
    </main>
  );
}
