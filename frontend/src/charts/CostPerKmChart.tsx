import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ConsumptionPoint } from "../api/types";
import { formatDate, formatMoney, plural } from "../format";
import { AXIS_LINE, AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chartTheme";
import ChartFrame from "./ChartFrame";
import { ConsumptionDot } from "./dots";
import { timeAxisProps, toTime } from "./timeAxis";

// O custo por km vem no mesmo endpoint do consumo (cada ciclo traz os dois números), por
// isso este gráfico recebe os mesmos pontos do ConsumptionChart. Usa a mesma bolinha: o
// ciclo fora da faixa aparece marcado aqui também, não como se fosse um custo normal.
export default function CostPerKmChart({ points }: { points: ConsumptionPoint[] }) {
  const last = points[points.length - 1];
  const data = points.map((p) => ({ ...p, t: toTime(p.date) }));
  const suspicious = points.filter((p) => p.outOfRange).length;
  let summary = `${plural(points.length, "ciclo", "ciclos")}; o mais recente custou ${formatMoney(last.costPerKm)} por km.`;
  if (suspicious > 0) summary += ` ${plural(suspicious, "ciclo", "ciclos")} fora da faixa de consumo, marcado${suspicious === 1 ? "" : "s"} em âmbar.`;
  return (
    <ChartFrame
      unit="R$/km"
      title="Custo por km"
      summary={summary}
      items={points.map((p) => `${formatDate(p.date)}: ${formatMoney(p.costPerKm)} por km${p.outOfRange ? " (consumo fora da faixa)" : ""}`)}
    >
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: -4 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis {...timeAxisProps(points.map((p) => p.date))} tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(Number(v))} />
          <Tooltip {...TOOLTIP_STYLE} labelFormatter={(t) => formatDate(new Date(Number(t)).toISOString().slice(0, 10))} formatter={(v) => formatMoney(Number(v))} />
          <Line type="linear" dataKey="costPerKm" name="R$/km" stroke={CHART_COLORS.series} strokeWidth={3} dot={ConsumptionDot} activeDot={false} />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
