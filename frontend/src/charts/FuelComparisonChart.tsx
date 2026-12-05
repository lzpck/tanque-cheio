import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { FuelComparison } from "../api/types";
import { formatMoney, fuelLabel, plural } from "../format";
import { AXIS_LINE, AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chartTheme";
import ChartFrame from "./ChartFrame";

// Compara o custo médio por km de cada combustível (ex.: gasolina x etanol). O número de
// ciclos aparece na lista porque uma média de 1 ciclo vale menos que uma de 10.
export default function FuelComparisonChart({ fuels }: { fuels: FuelComparison[] }) {
  // O gráfico precisa do nome em português no eixo; os números continuam os do servidor.
  const data = fuels.map((f) => ({ ...f, label: fuelLabel(f.fuelType) }));
  const fewCycles = fuels.some((f) => f.cycles < 3);
  return (
    <ChartFrame
      unit="R$/km"
      title="Gasolina x etanol"
      summary={`Custo médio por km de ${plural(fuels.length, "combustível", "combustíveis")}.${fewCycles ? " Algum combustível tem menos de 3 ciclos: a diferença ainda pode ser coincidência." : ""}`}
      items={fuels.map(
        (f) => `${fuelLabel(f.fuelType)}: ${formatMoney(f.averageCostPerKm)} por km (${plural(f.cycles, "ciclo", "ciclos")})`,
      )}
    >
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 22, right: 12, bottom: 0, left: -4 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="label" tick={{ ...AXIS_TICK, fontSize: 13 }} axisLine={AXIS_LINE} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(v) => formatMoney(Number(v))} />
          <Tooltip {...TOOLTIP_STYLE} formatter={(v) => formatMoney(Number(v))} cursor={false} />
          <Bar dataKey="averageCostPerKm" name="R$/km" fill={CHART_COLORS.series} stroke={CHART_COLORS.ink} strokeWidth={2}>
            {/* O valor escrito em cima de cada barra: a comparação não depende só da altura. */}
            <LabelList
              dataKey="averageCostPerKm"
              position="top"
              formatter={(v) => formatMoney(Number(v))}
              fill={CHART_COLORS.ink}
              fontFamily="var(--font-display)"
              fontWeight={700}
              fontSize={15}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
