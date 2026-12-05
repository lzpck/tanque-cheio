import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { PricePoint } from "../api/types";
import { formatDate, formatMoney, fuelLabel, plural } from "../format";
import { AXIS_LINE, AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chartTheme";
import ChartFrame from "./ChartFrame";
import { timeAxisProps, toTime } from "./timeAxis";

// Um ponto por abastecimento (parciais incluídos), já com o preço calculado pelo servidor.
export default function PricePerLiterChart({ points }: { points: PricePoint[] }) {
  const last = points[points.length - 1];
  const data = points.map((p) => ({ ...p, t: toTime(p.date) }));
  return (
    <ChartFrame
      unit="R$/litro"
      title="Preço por litro"
      summary={`${plural(points.length, "abastecimento", "abastecimentos")}; o mais recente custou ${formatMoney(last.pricePerLiter)} por litro.`}
      items={points.map(
        (p) => `${formatDate(p.date)}: ${formatMoney(p.pricePerLiter)} por litro (${fuelLabel(p.fuelType)})`,
      )}
    >
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: -4 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis {...timeAxisProps(points.map((p) => p.date))} tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(Number(v))} domain={["auto", "auto"]} />
          <Tooltip {...TOOLTIP_STYLE} labelFormatter={(t) => formatDate(new Date(Number(t)).toISOString().slice(0, 10))} formatter={(v) => formatMoney(Number(v))} />
          <Line
            type="linear"
            dataKey="pricePerLiter"
            name="R$/litro"
            stroke={CHART_COLORS.series}
            strokeWidth={3}
            dot={{ r: 3.5, fill: CHART_COLORS.series, stroke: CHART_COLORS.white, strokeWidth: 1.5 }}
            activeDot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
