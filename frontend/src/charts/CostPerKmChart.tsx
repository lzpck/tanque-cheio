import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ConsumptionPoint } from "../api/types";
import { formatDate, formatMoney } from "../format";
import ChartFrame from "./ChartFrame";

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
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={points}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tickFormatter={formatDate} />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="costPerKm" name="R$/km" stroke="#1b4d9c" />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
