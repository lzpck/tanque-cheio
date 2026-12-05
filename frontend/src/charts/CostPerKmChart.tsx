import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ConsumptionPoint } from "../api/types";
import { formatDate, formatMoney } from "../format";
import { AXIS_LINE, AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chartTheme";
import ChartFrame from "./ChartFrame";

// Marcador quadrado: junto com o traço pontilhado, distingue esta série da de preço por
// litro (bolinha, traço contínuo) mesmo sem enxergar a cor.
function squareDot(props: { cx?: number; cy?: number; payload?: ConsumptionPoint }) {
  const { cx, cy, payload } = props;
  if (cx === undefined || cy === undefined || !payload) return <g />;
  return <rect key={payload.date} x={cx - 4} y={cy - 4} width={8} height={8} fill={CHART_COLORS.ink} />;
}

// O custo por km vem no mesmo endpoint do consumo (cada ciclo traz os dois números), por
// isso este gráfico recebe os mesmos pontos do ConsumptionChart.
export default function CostPerKmChart({ points }: { points: ConsumptionPoint[] }) {
  const last = points[points.length - 1];
  return (
    <ChartFrame
      title="Custo por km"
      summary={`${points.length} ciclo(s); o mais recente custou ${formatMoney(last.costPerKm)} por km.`}
      items={points.map((p) => `${formatDate(p.date)}: ${formatMoney(p.costPerKm)} por km`)}
    >
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: -4 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="date" tickFormatter={formatDate} tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(Number(v))} />
          <Tooltip {...TOOLTIP_STYLE} labelFormatter={(l) => formatDate(String(l))} formatter={(v) => formatMoney(Number(v))} />
          <Line
            type="monotone"
            dataKey="costPerKm"
            name="R$/km"
            stroke={CHART_COLORS.ink}
            strokeWidth={2.5}
            strokeDasharray="6 4"
            dot={squareDot}
            activeDot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
