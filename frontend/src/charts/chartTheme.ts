// Cores e estilos dos gráficos, ligados aos tokens do global.css.
// Por que "var(--...)" em vez de "#1f3c88"? O SVG do Recharts aceita var() nos atributos
// (stroke, fill), então o gráfico muda junto com o resto do app quando um token muda, e
// nenhuma cor fica "escondida" dentro de um componente. Alternativa descartada: importar
// os hex do CSS para o JS (duas fontes de verdade que podem divergir).

export const CHART_COLORS = {
  /** Série principal (azul de faixa). */
  series: "var(--plate-blue)",
  /** Segunda série / contornos (tinta). */
  ink: "var(--ink)",
  /** Eixos e textos de apoio. */
  soft: "var(--ink-soft)",
  /** Linhas de grade. */
  grid: "var(--hairline)",
  /** Ponto de consumo fora da faixa: o único uso do âmbar nos gráficos. */
  warn: "var(--amber)",
  /** Fundo de pontos e da caixa de dica. */
  white: "var(--plate-white)",
} as const;

/** Texto dos eixos: números em letra de placa (Barlow Condensed 700), tinta suave. */
export const AXIS_TICK = {
  fill: CHART_COLORS.soft,
  fontSize: 14,
  fontFamily: "var(--font-display)",
  fontWeight: 700,
  letterSpacing: "0.04em",
} as const;

export const AXIS_LINE = { stroke: CHART_COLORS.soft } as const;

/** Caixa que aparece ao passar o mouse: mesmo desenho dos campos (borda escura, cantos 6px). */
export const TOOLTIP_STYLE = {
  contentStyle: {
    background: CHART_COLORS.white,
    border: "2px solid var(--ink)",
    borderRadius: 6,
    boxShadow: "none",
    fontFamily: "var(--font-body)",
    fontSize: 14,
    color: CHART_COLORS.ink,
  },
  labelStyle: { fontWeight: 600, color: CHART_COLORS.ink },
  itemStyle: { color: CHART_COLORS.ink },
} as const;
