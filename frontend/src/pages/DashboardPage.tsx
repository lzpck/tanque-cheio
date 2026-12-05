import { useCallback, useEffect, useState } from "react";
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
import { formatMoney, formatNumber } from "../format";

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

// Qual abastecimento o formulário está tratando: nenhum, um novo, ou um existente (editar).
type FormState = { mode: "closed" } | { mode: "new" } | { mode: "edit"; refueling: Refueling };

export default function DashboardPage({ vehicle }: { vehicle: Vehicle }) {
  const [period, setPeriod] = useState<Period>("all");
  const [stats, setStats] = useState<Stats | null>(null);
  const [refuelings, setRefuelings] = useState<Refueling[] | null>(null);
  // Um estado de erro POR requisição: se os dois efeitos dividissem um só, o sucesso de um
  // (setError(null)) apagaria a mensagem de falha do outro e a tela ficaria muda.
  const [statsError, setStatsError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({ mode: "closed" });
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
    setForm({ mode: "closed" });
    reload();
  }

  const hasCycles = stats !== null && stats.consumption.length > 0;

  return (
    <main>
      <h1>{vehicle.name}</h1>
      <p>
        {[vehicle.plate, vehicle.year, `tanque de ${formatNumber(vehicle.tankCapacityLiters, 0)} L`]
          .filter((part) => part !== null && part !== "")
          .join(" · ")}
      </p>

      {statsError && (
        <p role="alert" className="alert">Não foi possível carregar as estatísticas: {statsError}</p>
      )}

      <div className="field">
        <label htmlFor="period">Período</label>
        <select id="period" value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
          <option value="all">Todo o histórico</option>
          <option value="12">Últimos 12 meses</option>
        </select>
      </div>

      {stats === null && !statsError && <p>Carregando…</p>}

      {stats !== null && (
        <>
          <section>
            <h2>Resumo</h2>
            <dl>
              <dt>Consumo médio</dt>
              <dd>{stats.summary.averageKmPerLiter === null ? "-" : `${formatNumber(stats.summary.averageKmPerLiter)} km/l`}</dd>
              <dt>Último consumo</dt>
              <dd>{stats.summary.lastKmPerLiter === null ? "-" : `${formatNumber(stats.summary.lastKmPerLiter)} km/l`}</dd>
              <dt>Custo médio por km</dt>
              <dd>{stats.summary.averageCostPerKm === null ? "-" : formatMoney(stats.summary.averageCostPerKm)}</dd>
            </dl>
          </section>

          {/* Sem ciclo não há o que desenhar: em vez de gráficos vazios, explicamos como começar. */}
          {!hasCycles && (
            <p>
              Ainda não há consumo para mostrar. Para calcular o consumo, registre pelo menos dois
              abastecimentos com tanque completo (marque "Tanque completo" ao encher o tanque até o fim).
            </p>
          )}
          {hasCycles && <ConsumptionChart points={stats.consumption} />}
          {hasCycles && <CostPerKmChart points={stats.consumption} />}
          {hasCycles && stats.fuelComparison.length > 0 && <FuelComparisonChart fuels={stats.fuelComparison} />}
          {stats.pricePerLiter.length > 0 && <PricePerLiterChart points={stats.pricePerLiter} />}
          {stats.monthlySpend.length > 0 && <MonthlySpendChart months={stats.monthlySpend} />}
        </>
      )}

      <section>
        <h2>Abastecimentos</h2>
        {form.mode === "closed" && (
          <button type="button" className="button" onClick={() => setForm({ mode: "new" })}>
            Novo abastecimento
          </button>
        )}
        {form.mode !== "closed" && (
          <RefuelingForm
            // key faz o React criar um formulário NOVO ao trocar de abastecimento, em vez de
            // reaproveitar o estado (campos digitados) do anterior.
            key={form.mode === "edit" ? form.refueling.id : "new"}
            vehicleId={vehicle.id}
            refueling={form.mode === "edit" ? form.refueling : undefined}
            onSaved={handleSaved}
            onCancel={() => setForm({ mode: "closed" })}
          />
        )}
        {deleteError && (
          <p role="alert" className="alert">{deleteError}</p>
        )}
        {listError && (
          <p role="alert" className="alert">Não foi possível carregar os abastecimentos: {listError}</p>
        )}
        {refuelings !== null && (
          <RefuelingTable
            refuelings={refuelings}
            onEdit={(r) => setForm({ mode: "edit", refueling: r })}
            onDelete={deleteRefueling}
          />
        )}
      </section>
    </main>
  );
}
