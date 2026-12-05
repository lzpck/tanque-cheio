import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { PricePoint } from "../api/types";
import { formatDate, formatMoney, fuelLabel } from "../format";
import ChartFrame from "./ChartFrame";

// Um ponto por abastecimento (parciais incluídos), já com o preço calculado pelo servidor.
export default function PricePerLiterChart({ points }: { points: PricePoint[] }) {
  const last = points[points.length - 1];
  return (
    <ChartFrame
      title="Preço por litro"
      summary={`${points.length} abastecimento(s); o mais recente custou ${formatMoney(last.pricePerLiter)} por litro.`}
      items={points.map(
        (p) => `${formatDate(p.date)}: ${formatMoney(p.pricePerLiter)} por litro (${fuelLabel(p.fuelType)})`,
      )}
    >
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={points}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tickFormatter={formatDate} />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="pricePerLiter" name="R$/litro" stroke="#1b4d9c" />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
