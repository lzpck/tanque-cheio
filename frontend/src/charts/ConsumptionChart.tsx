import type { ReactNode } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ConsumptionPoint } from "../api/types";
import { formatDate, formatMoney, formatNumber, plural } from "../format";
import { AXIS_LINE, AXIS_TICK, CHART_COLORS, TOOLTIP_STYLE } from "./chartTheme";
import ChartFrame from "./ChartFrame";
import { ConsumptionDot } from "./dots";
import { timeAxisProps, toTime } from "./timeAxis";

interface ConsumptionChartProps {
  points: ConsumptionPoint[];
  /** Médias que o servidor já calculou (o front só as mostra ao lado da leitura atual). */
  averageKmPerLiter: number | null;
  averageCostPerKm: number | null;
  /** Seletor de período, mostrado no cabeçalho do bloco. */
  headerExtra?: ReactNode;
  /** Pedido para conferir o abastecimento que fechou o ciclo desta data (abre a edição). */
  onReview?: (date: string) => void;
}

// Um ponto fora da faixa (provável erro de digitação) não pode mandar na escala do gráfico:
// um 43 km/l ao lado de ciclos de 11 km/l esmagaria todos os outros numa linha reta. Por isso
// o eixo vertical é calculado só com os ciclos normais, e o ponto suspeito é desenhado no
// limite da escala (marcado em âmbar). O valor verdadeiro continua na dica, na lista e na leitura.
function scaleFor(points: ConsumptionPoint[]) {
  const normal = points.filter((p) => !p.outOfRange).map((p) => p.kmPerLiter);
  if (normal.length === 0 || normal.length === points.length) return null; // nada a limitar
  const low = Math.floor(Math.min(...normal) * 0.9);
  const high = Math.ceil(Math.max(...normal) * 1.1);
  return { low, high };
}

// Os pontos chegam prontos do endpoint /stats/consumption: o front não recalcula km/l.
// Este bloco é o destaque do painel: a leitura atual escrita como uma placa e, ao lado,
// a série recente.
export default function ConsumptionChart({ points, averageKmPerLiter, averageCostPerKm, headerExtra, onReview }: ConsumptionChartProps) {
  const outOfRange = points.filter((p) => p.outOfRange).length;
  const last = points[points.length - 1];
  const scale = scaleFor(points);
  const data = points.map((p) => ({
    ...p,
    t: toTime(p.date),
    // Posição desenhada: igual ao valor, exceto no ponto suspeito, que fica preso à escala.
    plotted: scale ? Math.min(Math.max(p.kmPerLiter, scale.low), scale.high) : p.kmPerLiter,
  }));

  // "Ciclo" é o jargão do produto; a frase de abertura diz o que ele é e de onde vem o km/l, uma vez.
  let summary = `${plural(points.length, "ciclo", "ciclos")} de consumo; o último fez ${formatNumber(last.kmPerLiter)} km/l. Cada ciclo vai de um tanque completo ao seguinte: km rodados divididos pelos litros abastecidos nesse trecho.`;
  if (outOfRange > 0) {
    summary += ` ${plural(outOfRange, "ponto", "pontos")} fora da faixa que você configurou, marcado${outOfRange === 1 ? "" : "s"} em âmbar na borda do gráfico.`;
  }

  const reviewButton = (date: string) =>
    onReview && (
      <button type="button" className="link-button" onClick={() => onReview(date)}
        aria-label={`Conferir abastecimento de ${formatDate(date)}`}>
        Conferir abastecimento
      </button>
    );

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
            <>
              <p className="reading__note">
                Este ciclo ficou fora da faixa que você configurou. Confira se os dados foram digitados certo.
              </p>
              {reviewButton(last.date)}
            </>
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
      {outOfRange > 0 && (
        <p className="facts__note">
          As médias incluem {plural(outOfRange, "ciclo fora da faixa", "ciclos fora da faixa")}.
        </p>
      )}
    </>
  );

  return (
    <ChartFrame
      title="Consumo (km/l)"
      summary={summary}
      // A lista só abre sozinha quando há ciclo fora da faixa: é onde moram o aviso por data e o
      // botão de revisar. Sem aviso, ela repetiria o gráfico e o resumo, então fica recolhida.
      valuesOpen={outOfRange > 0}
      aside={aside}
      headerExtra={headerExtra}
      items={points.map((p) => (
        <>
          <span>{formatDate(p.date)}</span>
          <span className="plate__characters">{formatNumber(p.kmPerLiter)} km/l</span>
          {p.outOfRange && <strong className="flag">fora da faixa</strong>}
          {p.outOfRange && reviewButton(p.date)}
        </>
      ))}
    >
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 12, right: 16, bottom: 0, left: -8 }}>
          <CartesianGrid stroke={CHART_COLORS.grid} vertical={false} />
          <XAxis {...timeAxisProps(points.map((p) => p.date))} tick={AXIS_TICK} axisLine={AXIS_LINE} tickLine={false} />
          <YAxis
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            domain={scale ? [scale.low, scale.high] : ["auto", "auto"]}
            allowDataOverflow
          />
          <Tooltip
            {...TOOLTIP_STYLE}
            labelFormatter={(t) => formatDate(new Date(Number(t)).toISOString().slice(0, 10))}
            // A dica mostra o valor verdadeiro, não a posição presa à escala.
            formatter={(_value, _name, item) => `${formatNumber((item.payload as ConsumptionPoint).kmPerLiter)} km/l`}
          />
          <Line type="linear" dataKey="plotted" name="km/l" stroke={CHART_COLORS.series} strokeWidth={3} dot={ConsumptionDot} activeDot={false} />
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
