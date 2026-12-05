import type { ReactNode } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ConsumptionPoint } from "../api/types";
import { formatDate, formatMoney, formatNumber } from "../format";
import { AXIS_LINE, AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chartTheme";
import ChartFrame from "./ChartFrame";

// Bolinha de cada ponto. Um ciclo normal é uma bolinha azul pequena; o fora da faixa
// (provável erro de digitação) é maior, âmbar e com contorno escuro grosso. A cor sozinha
// não basta (daltonismo): o tamanho e o contorno também mudam, e o mesmo aviso aparece em
// texto na lista abaixo do gráfico ("consumo fora da faixa").
function renderDot(props: { cx?: number; cy?: number; payload?: ConsumptionPoint }) {
  const { cx, cy, payload } = props;
  if (cx === undefined || cy === undefined || !payload) return <g />;
  return payload.outOfRange ? (
    <circle key={payload.date} cx={cx} cy={cy} r={8} fill={CHART_COLORS.warn} stroke={CHART_COLORS.ink} strokeWidth={2.5} />
  ) : (
    <circle key={payload.date} cx={cx} cy={cy} r={4} fill={CHART_COLORS.series} stroke={CHART_COLORS.white} strokeWidth={1.5} />
  );
}

interface ConsumptionChartProps {
  points: ConsumptionPoint[];
  /** Médias que o servidor já calculou (o front só as mostra ao lado da leitura atual). */
  averageKmPerLiter: number | null;
  averageCostPerKm: number | null;
  /** Seletor de período, mostrado no cabeçalho do bloco. */
  headerExtra?: ReactNode;
}

// Os pontos chegam prontos do endpoint /stats/consumption: o front não recalcula km/l.
// Este bloco é o destaque do painel: a leitura atual escrita como uma placa e, ao lado,
// a série recente.
export default function ConsumptionChart({ points, averageKmPerLiter, averageCostPerKm, headerExtra }: ConsumptionChartProps) {
  const outOfRange = points.filter((p) => p.outOfRange).length;
  const last = points[points.length - 1];
  let summary = `${points.length} ciclo(s) de consumo; o mais recente fez ${formatNumber(last.kmPerLiter)} km/l.`;
  if (outOfRange > 0) {
    summary += ` ${outOfRange} ponto(s) fora da faixa configurada.`;
  }

  const aside = (
    <>
      {/* Reutiliza a placa: faixa azul com o rótulo e o valor em caracteres de placa. */}
      <div className={`plate reading${last.outOfRange ? " reading--warn" : ""}`}>
        <div className="plate__band">
          <span className="plate__wordmark">Último ciclo</span>
          <span className="plate__legend" aria-hidden="true">
            {formatDate(last.date)}
          </span>
        </div>
        <div className="reading__body">
          <p className="reading__value plate__characters">
            {formatNumber(last.kmPerLiter)}
            <span className="reading__unit">km/l</span>
          </p>
          {last.outOfRange && (
            <p className="reading__note">
              Este ciclo ficou com consumo fora da faixa que você configurou. Confira se os dados foram digitados certo.
            </p>
          )}
        </div>
      </div>
      <dl className="facts">
        <div>
          <dt>Consumo médio</dt>
          <dd>{averageKmPerLiter === null ? "-" : `${formatNumber(averageKmPerLiter)} km/l`}</dd>
        </div>
        <div>
          <dt>Custo médio por km</dt>
          <dd>{averageCostPerKm === null ? "-" : formatMoney(averageCostPerKm)}</dd>
        </div>
      </dl>
    </>
  );

  return (
    <ChartFrame
      title="Consumo (km/l)"
      summary={summary}
      valuesOpen
      aside={aside}
      headerExtra={headerExtra}
      items={points.map((p) => (
        <>
          <span>{formatDate(p.date)}</span>
          <span className="plate__characters">{formatNumber(p.kmPerLiter)} km/l</span>
          {p.outOfRange && <strong className="flag">consumo fora da faixa</strong>}
        </>
      ))}
    >
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={points} margin={{ top: 12, right: 12, bottom: 0, left: -8 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis dataKey="date" tickFormatter={formatDate} tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} domain={["auto", "auto"]} />
          <Tooltip {...TOOLTIP_STYLE} labelFormatter={(l) => formatDate(String(l))} />
          <Line type="monotone" dataKey="kmPerLiter" name="km/l" stroke={CHART_COLORS.series} strokeWidth={3} dot={renderDot} activeDot={false} />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
