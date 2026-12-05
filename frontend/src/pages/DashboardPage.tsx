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
  // Um estado de erro POR requisição: se os dois efeitos dividissem um só, o sucesso de um
  // (setError(null)) apagaria a mensagem de falha do outro e a tela ficaria muda.
  const [statsError, setStatsError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Refueling | null>(null);
  // Sobe a cada gravação de um abastecimento NOVO: a key diferente faz o React montar um
  // formulário limpo (campos vazios), pronto para o próximo lançamento.
  const [formResets, setFormResets] = useState(0);
  const registerRef = useRef<HTMLElement>(null);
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
    apiFetch<Refueling[]>(`${base}/refuelings`)
      .then((list) => {
        if (!cancelled) {
          setRefuelings(list);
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
    try {
      await apiFetch(`${base}/refuelings/${refueling.id}`, { method: "DELETE" });
      reload();
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Erro inesperado.");
      throw e; // avisa a tabela de que falhou
    }
  }

  function handleSaved() {
    setEditing(null);
    setFormResets((n) => n + 1);
    reload();
  }

  // Ao clicar em "Editar" na tabela (lá embaixo), leva a pessoa até o formulário do topo e
  // põe o cursor no primeiro campo, senão ela não perceberia que o formulário mudou.
  useEffect(() => {
    if (editing === null) return;
    registerRef.current?.scrollIntoView?.({ block: "start" });
    registerRef.current?.querySelector<HTMLElement>("input")?.focus();
  }, [editing]);

  const hasCycles = stats !== null && stats.consumption.length > 0;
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
          <Link className="topbar__link" to="/vehicle/edit">Editar</Link>
          <span className="plate__legend" aria-hidden="true">
            km/l
          </span>
        </div>
        <div className="vehicle-plate__body">
          <h1 className="vehicle-plate__name plate__characters">{vehicle.name}</h1>
          {vehicle.plate && <p className="vehicle-plate__id plate__characters">{vehicle.plate}</p>}
        </div>
      </section>

      {statsError && (
        <p role="alert" className="alert">Não foi possível carregar as estatísticas: {statsError}</p>
      )}

      {/* Registro primeiro: o formulário nunca fica escondido atrás de um botão. */}
      <section className="panel" ref={registerRef}>
        <div className="panel__head">
          <h2 className="panel__title">{editing ? "Editar abastecimento" : "Novo abastecimento"}</h2>
        </div>
        <RefuelingForm
          // key faz o React criar um formulário NOVO ao trocar de abastecimento, em vez de
          // reaproveitar o estado (campos digitados) do anterior.
          key={editing ? `edit-${editing.id}` : `new-${formResets}`}
          vehicleId={vehicle.id}
          refueling={editing ?? undefined}
          onSaved={handleSaved}
          onCancel={editing ? () => setEditing(null) : undefined}
        />
      </section>

      {stats === null && !statsError && <p className="loading" role="status">Carregando…</p>}

      {stats !== null && hasCycles && (
        <ConsumptionChart
          points={stats.consumption}
          averageKmPerLiter={stats.summary.averageKmPerLiter}
          averageCostPerKm={stats.summary.averageCostPerKm}
          headerExtra={periodControl}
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
          <p role="alert" className="alert">Não foi possível carregar os abastecimentos: {listError}</p>
        )}
        {refuelings === null && !listError && <p className="loading" role="status">Carregando…</p>}
        {refuelings !== null && (
          <RefuelingTable
            refuelings={refuelings}
            onEdit={(r) => setEditing(r)}
            onDelete={deleteRefueling}
          />
        )}
      </section>

      {/* Os demais gráficos, em grade. O período (seletor no bloco de consumo) vale para todos. */}
      {stats !== null && (
        <section aria-labelledby="more-charts-title">
          <div className="panel__head">
            <h2 id="more-charts-title" className="panel__title">Custos e comparações</h2>
          </div>
          {!hasCycles && stats.pricePerLiter.length === 0 && stats.monthlySpend.length === 0 && (
            <p className="loading">Os gráficos de custo, preço e gasto aparecem aqui depois dos primeiros abastecimentos.</p>
          )}
          <div className="charts-grid">
            {hasCycles && <CostPerKmChart points={stats.consumption} />}
            {stats.pricePerLiter.length > 0 && <PricePerLiterChart points={stats.pricePerLiter} />}
            {stats.monthlySpend.length > 0 && <MonthlySpendChart months={stats.monthlySpend} />}
            {hasCycles && stats.fuelComparison.length > 0 && <FuelComparisonChart fuels={stats.fuelComparison} />}
          </div>
        </section>
      )}
    </main>
  );
}
