import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthlySpend } from "../api/types";
import { formatMoney, formatMonth } from "../format";
import { AXIS_LINE, AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chartTheme";
import ChartFrame from "./ChartFrame";

export default function MonthlySpendChart({ months }: { months: MonthlySpend[] }) {
  const total = months.reduce((sum, m) => sum + m.total, 0);
  return (
    <ChartFrame
      title="Gasto por mês"
      summary={`${months.length} mês(es) com abastecimento; total de ${formatMoney(total)} no período.`}
      items={months.map((m) => `${formatMonth(m.month)}: ${formatMoney(m.total)}`)}
    >
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={months} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="month" tickFormatter={formatMonth} tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(Number(v))} />
          <Tooltip {...TOOLTIP_STYLE} labelFormatter={(l) => formatMonth(String(l))} formatter={(v) => formatMoney(Number(v))} cursor={false} />
          <Bar dataKey="total" name="Gasto (R$)" fill={CHART_COLORS.series} stroke={CHART_COLORS.ink} strokeWidth={2} />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
