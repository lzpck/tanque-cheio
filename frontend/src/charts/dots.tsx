import type { ConsumptionPoint } from "../api/types";
import { CHART_COLORS } from "./chartTheme";

// Bolinha de cada ciclo de consumo. Um ciclo normal é uma bolinha azul pequena; o fora da
// faixa (provável erro de digitação) é maior, âmbar e com contorno escuro grosso. A cor
// sozinha não basta (daltonismo): o tamanho e o contorno também mudam, e o mesmo aviso
// aparece em texto na lista abaixo do gráfico. Os gráficos de consumo e de custo por km usam
// esta mesma peça, para o mesmo ciclo suspeito ter a mesma cara nos dois.
export function ConsumptionDot(props: { cx?: number; cy?: number; payload?: ConsumptionPoint }) {
  const { cx, cy, payload } = props;
  if (cx === undefined || cy === undefined || !payload) return <g />;
  return payload.outOfRange ? (
    <circle key={payload.date} cx={cx} cy={cy} r={8} fill={CHART_COLORS.warn} stroke={CHART_COLORS.ink} strokeWidth={2.5} />
  ) : (
    <circle key={payload.date} cx={cx} cy={cy} r={4} fill={CHART_COLORS.series} stroke={CHART_COLORS.white} strokeWidth={1.5} />
  );
}
