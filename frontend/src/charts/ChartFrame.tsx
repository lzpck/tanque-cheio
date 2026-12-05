import type { ReactNode } from "react";

interface ChartFrameProps {
  title: string;
  /** Frase que resume o gráfico em texto (para quem não enxerga o desenho). */
  summary: string;
  /** Os mesmos pontos do gráfico, em lista, para leitores de tela e para conferir valores. */
  items: ReactNode[];
  /** Deixa a lista de valores aberta (o gráfico de consumo abre quando há ciclo fora da faixa). */
  valuesOpen?: boolean;
  /** Conteúdo ao lado do gráfico (só o consumo usa: a leitura atual e as médias). */
  aside?: ReactNode;
  /** Controle no cabeçalho do bloco (o seletor de período fica no bloco de consumo). */
  headerExtra?: ReactNode;
  /** Unidade escrita no canto da faixa azul ("R$/km"), como a sigla do país na placa Mercosul. */
  unit?: string;
  children: ReactNode;
}

// Moldura comum dos cinco gráficos: título (h2), resumo em texto, o desenho e a lista dos
// pontos. Um gráfico em SVG, sozinho, é "mudo" para leitores de tela; o resumo e a lista
// entregam a mesma informação em texto. Por isso o desenho recebe aria-hidden: quem usa
// leitor de tela lê a lista e não ouve um SVG confuso.
// A lista fica dentro de um <details>: recolhida por padrão (não repete dezenas de linhas
// na tela), mas continua no HTML e abre com um clique ou com o teclado.
export default function ChartFrame({ title, summary, items, valuesOpen = false, aside, headerExtra, unit, children }: ChartFrameProps) {
  const values = (
    <details className="chart__values" open={valuesOpen}>
      <summary>Valores do gráfico</summary>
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
  // Os gráficos sem coluna lateral levam a faixa azul da placa no lugar do cabeçalho: o
  // título vira o "rótulo" da faixa e a unidade vai na legenda do canto. A faixa É o cabeçalho
  // (não é uma caixa dentro do painel), então não quebra a regra de não aninhar caixas.
  if (!aside) {
    return (
      <section className="panel panel--plate">
        <div className="plate__band">
          <h2 className="panel__title plate__title">{title}</h2>
          {unit && (
            <span className="plate__legend" aria-hidden="true">
              {unit}
            </span>
          )}
        </div>
        <div className="panel__body">
          {plot}
          {values}
        </div>
      </section>
    );
  }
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
