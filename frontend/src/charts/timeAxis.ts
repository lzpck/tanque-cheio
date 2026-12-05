// Eixo de datas honesto: a posição de cada ponto é proporcional ao tempo real. Num eixo de
// "categorias" (um ponto a cada fatia igual) dois abastecimentos com 1 dia de diferença
// ficariam tão afastados quanto dois com 2 meses, e a inclinação da linha mentiria.
import { formatDate } from "../format";

/** "2026-03-10" -> milissegundos (UTC) daquele dia; serve de coordenada horizontal. */
export function toTime(isoDate: string): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

const DAY = 86_400_000;

/** "dd/mm/aa", curto o bastante para 4 rótulos caberem em 390px sem se sobrepor. */
function shortDate(t: number): string {
  const iso = new Date(t).toISOString().slice(0, 10);
  const [d, m, y] = formatDate(iso).split("/");
  return `${d}/${m}/${y.slice(2)}`;
}

/** Propriedades do <XAxis> para um conjunto de datas: escala de tempo, poucas marcas, margem. */
export function timeAxisProps(dates: string[]) {
  const times = dates.map(toTime);
  const min = Math.min(...times);
  const max = Math.max(...times);
  const span = Math.max(max - min, DAY);
  const pad = span * 0.04; // respiro nas pontas para a bolinha não ser cortada
  // No máximo 4 marcas, espalhadas do primeiro ao último dia.
  const count = Math.min(4, new Set(times).size);
  const ticks =
    count <= 1 ? [min] : Array.from({ length: count }, (_, i) => Math.round(min + ((max - min) * i) / (count - 1)));
  return {
    dataKey: "t",
    type: "number" as const,
    scale: "time" as const,
    domain: [min - pad, max + pad] as [number, number],
    ticks,
    tickFormatter: (t: number) => shortDate(t),
  };
}
