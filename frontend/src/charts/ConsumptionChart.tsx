import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ConsumptionPoint } from "../api/types";
import { formatDate, formatNumber } from "../format";
import ChartFrame from "./ChartFrame";

// Bolinha de cada ponto: os pontos fora da faixa (provável erro de digitação) ficam maiores
// e vermelhos. A cor sozinha não basta (daltonismo): o mesmo aviso também aparece em texto
// na lista abaixo do gráfico ("consumo fora da faixa").
function renderDot(props: { cx?: number; cy?: number; payload?: ConsumptionPoint }) {
  const { cx, cy, payload } = props;
  if (cx === undefined || cy === undefined || !payload) return <g />;
  return payload.outOfRange ? (
    <circle key={payload.date} cx={cx} cy={cy} r={7} fill="#c0392b" stroke="#000" />
  ) : (
    <circle key={payload.date} cx={cx} cy={cy} r={3} fill="#1b4d9c" />
  );
}

// Os pontos chegam prontos do endpoint /stats/consumption: o front não recalcula km/l.
export default function ConsumptionChart({ points }: { points: ConsumptionPoint[] }) {
  const outOfRange = points.filter((p) => p.outOfRange).length;
  const last = points[points.length - 1];
  let summary = `${points.length} ciclo(s) de consumo; o mais recente fez ${formatNumber(last.kmPerLiter)} km/l.`;
  if (outOfRange > 0) {
    summary += ` ${outOfRange} ponto(s) fora da faixa configurada.`;
  }

  return (
    <ChartFrame
      title="Consumo (km/l)"
      summary={summary}
      items={points.map((p) => (
        <>
          {formatDate(p.date)}: {formatNumber(p.kmPerLiter)} km/l
          {p.outOfRange && (
            <>
              {" "}
              <strong>consumo fora da faixa</strong>
            </>
          )}
        </>
      ))}
    >
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={points}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" tickFormatter={formatDate} />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="kmPerLiter" name="km/l" stroke="#1b4d9c" dot={renderDot} />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
