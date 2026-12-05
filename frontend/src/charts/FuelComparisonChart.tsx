import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { FuelComparison } from "../api/types";
import { formatMoney, fuelLabel } from "../format";
import ChartFrame from "./ChartFrame";

// Compara o custo médio por km de cada combustível (ex.: gasolina x etanol). O número de
// ciclos aparece na lista porque uma média de 1 ciclo vale menos que uma de 10.
export default function FuelComparisonChart({ fuels }: { fuels: FuelComparison[] }) {
  // O gráfico precisa do nome em português no eixo; os números continuam os do servidor.
  const data = fuels.map((f) => ({ ...f, label: fuelLabel(f.fuelType) }));
  return (
    <ChartFrame
      title="Gasolina x etanol"
      summary={`Custo médio por km de ${fuels.length} combustível(is).`}
      items={fuels.map(
        (f) => `${fuelLabel(f.fuelType)}: ${formatMoney(f.averageCostPerKm)} por km (${f.cycles} ciclo(s))`,
      )}
    >
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="averageCostPerKm" name="R$/km" fill="#1b4d9c" />
        </BarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
