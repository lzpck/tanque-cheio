import type { ReactNode } from "react";

interface ChartFrameProps {
  title: string;
  /** Frase que resume o gráfico em texto (para quem não enxerga o desenho). */
  summary: string;
  /** Os mesmos pontos do gráfico, em lista, para leitores de tela e para conferir valores. */
  items: ReactNode[];
  children: ReactNode;
}

// Moldura comum dos cinco gráficos: título (h2), resumo em texto, o desenho e a lista dos
// pontos. Um gráfico em SVG, sozinho, é "mudo" para leitores de tela; o resumo e a lista
// entregam a mesma informação em texto. Por isso o desenho recebe aria-hidden: quem usa
// leitor de tela lê a lista e não ouve um SVG confuso.
export default function ChartFrame({ title, summary, items, children }: ChartFrameProps) {
  return (
    <section>
      <h2>{title}</h2>
      <p>{summary}</p>
      <div aria-hidden="true">{children}</div>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
