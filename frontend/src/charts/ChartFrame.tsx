import type { ReactNode } from "react";

interface ChartFrameProps {
  title: string;
  /** Frase que resume o gráfico em texto (para quem não enxerga o desenho). */
  summary: string;
  /** Os mesmos pontos do gráfico, em lista, para leitores de tela e para conferir valores. */
  items: ReactNode[];
  /** Deixa a lista de valores aberta (o gráfico de consumo precisa mostrar o aviso de fora da faixa). */
  valuesOpen?: boolean;
  /** Conteúdo ao lado do gráfico (só o consumo usa: a leitura atual e as médias). */
  aside?: ReactNode;
  /** Controle no cabeçalho do bloco (o seletor de período fica no bloco de consumo). */
  headerExtra?: ReactNode;
  children: ReactNode;
}

// Moldura comum dos cinco gráficos: título (h2), resumo em texto, o desenho e a lista dos
// pontos. Um gráfico em SVG, sozinho, é "mudo" para leitores de tela; o resumo e a lista
// entregam a mesma informação em texto. Por isso o desenho recebe aria-hidden: quem usa
// leitor de tela lê a lista e não ouve um SVG confuso.
// A lista fica dentro de um <details>: recolhida por padrão (não repete dezenas de linhas
// na tela), mas continua no HTML e abre com um clique ou com o teclado.
export default function ChartFrame({ title, summary, items, valuesOpen = false, aside, headerExtra, children }: ChartFrameProps) {
  const values = (
    <details className="chart__values" open={valuesOpen}>
      <summary>Valores em texto</summary>
      <ul className="points">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </details>
  );
  const plot = (
    <div className="chart__plot">
      <p className="chart__summary">{summary}</p>
      <div aria-hidden="true">{children}</div>
    </div>
  );
  return (
    <section className="panel">
      <div className="panel__head">
        <h2 className="panel__title">{title}</h2>
        {headerExtra}
      </div>
      {aside ? (
        <>
          <div className="consumption">
            <div>{aside}</div>
            {plot}
          </div>
          {/* Com a coluna lateral, a lista fica em largura total embaixo das duas colunas
              para a coluna esquerda não ficar com um vazio ao lado de um bloco alto. */}
          {values}
        </>
      ) : (
        <>
          {plot}
          {values}
        </>
      )}
    </section>
  );
}
