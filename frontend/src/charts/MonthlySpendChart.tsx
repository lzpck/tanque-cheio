import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthlySpend } from "../api/types";
import { formatMoney, formatMonth, plural } from "../format";
import { AXIS_LINE, AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chartTheme";
import ChartFrame from "./ChartFrame";

// A API só devolve os meses em que houve abastecimento. Se o gráfico desenhasse só esses,
// jan, fev e abr ficariam colados, escondendo que março não teve gasto. Preenchemos os meses
// do meio com zero: uma barra de altura zero diz "nada gasto", que é a verdade.
function withEmptyMonths(months: MonthlySpend[]): MonthlySpend[] {
  if (months.length < 2) return months;
  const byMonth = new Map(months.map((m) => [m.month, m.total]));
  const [fy, fm] = months[0].month.split("-").map(Number);
  const [ly, lm] = months[months.length - 1].month.split("-").map(Number);
  const filled: MonthlySpend[] = [];
  for (let y = fy, m = fm; y < ly || (y === ly && m <= lm); m === 12 ? ((m = 1), y++) : m++) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    filled.push({ month: key, total: byMonth.get(key) ?? 0 });
  }
  return filled;
}

export default function MonthlySpendChart({ months }: { months: MonthlySpend[] }) {
  const total = months.reduce((sum, m) => sum + m.total, 0);
  const data = withEmptyMonths(months);
  return (
    <ChartFrame
      unit="R$/mês"
      title="Gasto por mês"
      summary={`${plural(months.length, "mês", "meses")} com abastecimento; total de ${formatMoney(total)} no período.`}
      items={months.map((m) => `${formatMonth(m.month)}: ${formatMoney(m.total)}`)}
    >
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="month" tickFormatter={formatMonth} tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} interval="preserveStartEnd" minTickGap={24} />
          <YAxis width={78} tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(Number(v))} />
          <Tooltip {...TOOLTIP_STYLE} labelFormatter={(l) => formatMonth(String(l))} formatter={(v) => formatMoney(Number(v))} cursor={false} />
          <Bar dataKey="total" name="Gasto (R$)" fill={CHART_COLORS.series} stroke={CHART_COLORS.ink} strokeWidth={2} />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
