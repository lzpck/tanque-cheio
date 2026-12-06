---
name: Tanque Cheio
description: Diário de abastecimento em forma de placa Mercosul, com azul de faixa, branco chapado e números em letra condensada.
colors:
  plate-blue: "#1f3c88"
  plate-blue-deep: "#162b63"
  plate-blue-tint: "#c9d3f0"
  plate-white: "#ffffff"
  ink: "#14161a"
  ink-soft: "#5a6275"
  ground: "#eef0f4"
  hairline: "#d6dae3"
  amber: "#e5a100"
  amber-ink: "#9a6700"
  amber-tint: "#fff4d6"
  danger-ink: "#8c1d18"
  danger-tint: "#fdecea"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "0.12em"
  reading:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "4rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.12em"
  page-title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.1em"
  panel-title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.1em"
  wordmark:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.2em"
  button-label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.08em"
  data-figure:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.04em"
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  input:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 500
  label:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.1em"
  hint:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  legend:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.24em"
    textColor: "{colors.plate-blue-tint}"
rounded:
  control: "6px"
  plate: "12px"
spacing:
  xs: "6px"
  sm: "12px"
  band-gap: "16px"
  field-gap: "18px"
  md: "24px"
  plate-padding: "32px"
components:
  plate:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plate}"
    width: "28rem"
  plate-band:
    backgroundColor: "{colors.plate-blue}"
    textColor: "{colors.plate-white}"
    typography: "{typography.wordmark}"
    padding: "8px 20px"
  plate-mark:
    textColor: "{colors.plate-white}"
    width: "1.5rem"
    height: "1.5rem"
  plate-legend:
    textColor: "{colors.plate-blue-tint}"
    typography: "{typography.legend}"
  plate-body:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink}"
    padding: "28px 32px 26px"
  topbar:
    backgroundColor: "{colors.plate-blue}"
    textColor: "{colors.plate-white}"
    typography: "{typography.wordmark}"
    padding: "10px 0"
  vehicle-plate:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plate}"
    width: "38rem"
  panel:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.plate}"
    padding: "22px 24px 24px"
  reading:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink}"
    typography: "{typography.reading}"
    rounded: "{rounded.plate}"
    padding: "14px 20px 16px"
  reading-warn:
    backgroundColor: "{colors.amber-tint}"
    textColor: "{colors.amber-ink}"
  flag:
    backgroundColor: "{colors.amber-tint}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.control}"
    padding: "0 8px"
  field-input:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink}"
    typography: "{typography.input}"
    rounded: "{rounded.control}"
    height: "3rem"
    padding: "0 14px"
  button-primary:
    backgroundColor: "{colors.plate-blue}"
    textColor: "{colors.plate-white}"
    typography: "{typography.button-label}"
    rounded: "{rounded.control}"
    height: "3.25rem"
  button-primary-hover:
    backgroundColor: "{colors.plate-blue-deep}"
  button-primary-disabled:
    backgroundColor: "{colors.ink-soft}"
  button-ghost:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "2.25rem"
  button-danger:
    backgroundColor: "{colors.danger-ink}"
    textColor: "{colors.plate-white}"
    rounded: "{rounded.control}"
    height: "2.25rem"
  link-button:
    textColor: "{colors.plate-blue}"
  alert-error:
    backgroundColor: "{colors.danger-tint}"
    textColor: "{colors.danger-ink}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
  notice:
    backgroundColor: "{colors.plate-white}"
    textColor: "{colors.plate-blue-deep}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
---

# Design System: Tanque Cheio

## Overview

**Creative North Star: "A Placa Mercosul"**

O app é o carro do usuário. A tela de entrada é uma placa de veículo brasileira: faixa azul no topo com o rótulo da tela ("Acesso" ou "Cadastro") em letras espaçadas, a legenda "km/l" no canto, painel branco de borda escura, título em letra condensada de caixa alta. O mundo foi sorteado e mantido pelo dono. As telas internas herdam o mundo na ordem "Registro primeiro": a faixa superior azul faz as vezes da faixa da placa, a placa do carro identifica o veículo (nome, placa, ano e tanque), o formulário de abastecimento vem logo abaixo, e só depois aparecem o consumo, a tabela e os demais gráficos. A assinatura das telas internas é o consumo do último ciclo escrito como caracteres de placa (`.reading`).

A superfície é de ferramenta, no modo Operate: o dono registra abastecimentos depois de abastecer, sobretudo no computador; o celular só precisa ser utilizável. Por isso o sistema é chapado e legível. Cores sólidas, sem degradê, bordas escuras e grossas, um único momento de movimento. A profundidade vem da borda e de uma sombra suave, não de camadas de vidro ou brilho. Em vez de uma fileira de cartões "número grande, rótulo pequeno", há um único número em destaque e as médias em lista de definição com divisória.

A placa é uma peça genérica e reutilizável (faixa, rótulo, legenda, caracteres). A marca do produto é a logo marcador-C (`docs/logo/`), que mora na metade azul das telas de entrada e não dentro da placa. A moldura das telas de entrada (centralização, largura, respiros) é uma camada específica por cima dela e não deve ser copiada para outras telas. O painel (`.panel`) é o contêiner das telas internas: mesma borda de 3px e canto de 12px da placa, sem faixa azul.

**Key Characteristics:**
- Azul de faixa, branco de placa e tinta quase preta sobre cinza claro, tudo chapado.
- Barlow Condensed 700 em caixa alta e bem espaçada para marca, títulos, botões e todo número de dado; Barlow para rótulos e texto corrido.
- Bordas escuras definem os objetos (3px em placa e painel, 2px em campos, alertas e na leitura); cantos de 6px e 12px; linhas de 1px em `hairline` só para divisórias internas.
- Algarismos tabulares ativados globalmente, para as colunas de km e litros alinharem na tabela.
- Foco por teclado sempre visível (contorno azul de 3px; branco sobre a faixa superior).
- Erro de formulário dito em texto, com borda do campo e `aria-invalid`, nunca só por cor.
- Todo gráfico tem resumo em texto e lista de valores; o desenho em SVG fica `aria-hidden`.

## Colors

Paleta de placa: um azul institucional, o branco da chapa, tinta quase preta e um cinza frio de fundo. Âmbar e vermelho de erro são semânticos e raros.

### Primary
- **Azul de Faixa** (`plate-blue`): faixa da placa e faixa superior, botão primário, links, séries dos gráficos (linha e barras), unidade "km/l" da leitura, seleção de texto, cursor de digitação, anel de foco e borda dos campos em hover.
- **Azul de Faixa Profundo** (`plate-blue-deep`): hover do botão primário e dos links, texto da confirmação de gravação (`.notice`).
- **Tom de Faixa** (`plate-blue-tint`): texto secundário sobre a faixa azul (legenda "km/l" e a data do último ciclo na faixa da leitura). Não é cor de texto sobre branco nem de preenchimento.

### Secondary
- **Âmbar de Alerta** (`amber`), **Tinta de Âmbar** (`amber-ink`) e **Tom de Âmbar** (`amber-tint`): reservados ao estado "consumo fora da faixa", e hoje têm quatro consumidores: três no bloco de consumo do painel e um na tabela de abastecimentos.
  - O ponto do gráfico de consumo fora da faixa usa o âmbar puro como preenchimento (raio 8, contorno `ink` de 2,5px). É um ponto, não uma série.
  - A leitura em estado de alerta (`.reading--warn`) usa `amber-tint` como fundo e `amber-ink` na nota.
  - O chip `.flag` ("fora da faixa", na lista de valores) usa `amber-tint`, `amber-ink` e borda inteira de 2px em `amber-ink`.
  - A etiqueta `.tag--warn` ("fora da faixa", na célula da data da tabela) usa `amber-tint` de fundo e borda de 2px em `amber-ink`, mas o TEXTO fica em `ink` (13px, peso 700): como é pequeno, o par `amber-ink`/`amber-tint` não sustentaria a leitura. A etiqueta comum `.tag` ("parcial") é neutra: borda `ink-soft`, fundo branco.
- Contraste medido: `amber-ink` sobre `amber-tint` dá 4,43:1, abaixo de 4,5:1, então esse par só vale como texto grande (de 1,25rem em peso 700 para cima), onde o mínimo é 3:1; a nota da leitura e o chip foram dimensionados assim. `amber-ink` sobre branco dá 4,86:1 e serve como texto comum. O âmbar puro sobre branco tem 2,2:1 e nunca é texto.

### Neutral
- **Branco de Placa** (`plate-white`): fundo da placa, do painel e dos campos, texto sobre azul.
- **Tinta** (`ink`): texto principal, borda da placa e do painel (3px), dos campos, da leitura e do cabeçalho da tabela (2px), contorno de barras e pontos de alerta nos gráficos.
- **Tinta Suave** (`ink-soft`): rótulos, dicas, texto de apoio, eixos dos gráficos e fundo do botão desabilitado. Contraste de 5,3:1 sobre o cinza de fundo e 6:1 sobre branco, segundo o comentário do CSS.
- **Cinza de Fundo** (`ground`): fundo do corpo da página e hover do botão secundário.
- **Linha Fina** (`hairline`): divisórias de 1px entre as médias (`.facts`), entre linhas da tabela e da lista de valores, e linhas horizontais de grade dos gráficos. Nunca é borda de objeto nem cor de texto.
- **Vermelho de Erro** (`danger-ink`) e **Tom de Erro** (`danger-tint`): texto e borda do alerta, borda do campo inválido, fundo do alerta, fundo da linha em confirmação de exclusão e botão "Confirmar exclusão".

### Named Rules
**The Reserved Amber Rule.** O âmbar significa uma coisa só: consumo fora da faixa configurada pelo usuário. Não decora, não destaca botão, não é cor de série de gráfico; só marca um ponto. O estado nunca depende só da cor: o ponto é maior e tem contorno escuro, e o mesmo aviso aparece em texto. Texto em âmbar é `amber-ink`, nunca o âmbar puro sobre branco, e sobre `amber-tint` só em tamanho grande e peso 700. Única exceção: o ponteiro âmbar da logo, que é parte da marca (o guia da logo reserva o âmbar ao ponteiro) e nunca se repete como decoração.

**The Flat Fill Rule.** Toda cor é chapada. Nenhum degradê, nenhum fundo translúcido.

## Typography

**Display Font:** Barlow Condensed (com Arial Narrow, sans-serif), somente peso 700
**Body Font:** Barlow (com system-ui, sans-serif), pesos 400, 500 e 600
**Label/Mono Font:** nenhuma separada; rótulos usam Barlow.

**Character:** A condensada de caixa alta e bem espaçada lembra os caracteres estampados da chapa; a Barlow, da mesma família, mantém o texto de formulário limpo. As fontes são hospedadas no próprio app (woff2 latino, `font-display: swap`); só esses quatro arquivos existem.

### Hierarchy
- **Reading** (700, 4rem, 1, 0.12em, Barlow Condensed): consumo do último ciclo na leitura; 3.5rem em telas de até 30rem. A unidade "km/l" ao lado vai em 1.5rem, cor `plate-blue`.
- **Display** (700, 2.75rem, 0.95, 0.12em, caixa alta, `text-wrap: balance`): título da placa de entrada (`h1`). Cai para 2.25rem em telas de até 30rem.
- **Page title** (700, 2.25rem, 1.1, 0.1em, caixa alta): título das telas de configurações e de cadastro do carro (`h1`). O nome do carro na placa do carro é o `h1` do painel (2rem, 1.75rem no celular) e o texto da placa em si vai em 2.25rem (2rem no celular), ambos em caracteres de placa.
- **Panel title** (700, 1.5rem, 1.1, 0.1em, caixa alta): título de cada painel e de cada gráfico (`h2`).
- **Wordmark** (700, 1.375rem, 1, 0.2em, caixa alta): nome do produto na faixa azul e na faixa superior (1.125rem com 0.14em no celular); também o rótulo "Último ciclo" na faixa da leitura.
- **Button label** (700, 1.375rem, 1, 0.08em, caixa alta): texto do botão primário; nos botões compactos cai para 1.0625rem.
- **Data figure** (700, 1.125rem, 1.2, 0.04em): números das colunas km, litros, valor e preço na tabela; as médias (`.facts dd`) usam 1.25rem e os valores dos pontos, os mesmos caracteres de placa sem caixa alta forçada, para "km/l" ficar em minúsculas.
- **Body** (400, 1rem, 1.5): texto corrido, estados vazios (largura máxima de 65ch) e a frase de troca entre login e cadastro.
- **Input** (500, 1.0625rem): texto digitado nos campos.
- **Label** (600, 0.8125rem, 1.2, 0.1em, caixa alta, cor `ink-soft`): rótulo de campo, seletor de período e (em 0.75rem) cabeçalho e rótulos de célula da tabela.
- **Hint** (400, 0.875rem, cor `ink-soft`): dica abaixo do campo, sem caixa alta.
- **Legend** (600, 0.75rem, 1, 0.24em, caixa alta, cor `plate-blue-tint`): "km/l" no canto da faixa, e a data do último ciclo na leitura; decorativa (`aria-hidden`).
- **Texto de gráfico**: eixos em Barlow 12px `ink-soft`; caixa de dica em Barlow 14px; valor sobre barra em Barlow Condensed 700, 15px.

### Named Rules
**The Plate Numerals Rule.** Números de dados (km, litros, km/l, valores) usam Barlow Condensed 700 com algarismos tabulares, como os caracteres de uma chapa.

**The Tabular Everywhere Rule.** `font-variant-numeric: tabular-nums` está ativo globalmente no `body`, de propósito, para as colunas alinharem pelo dígito. Não desligue por componente.

## Layout

Telas de entrada: duas metades. Do 60rem para cima, duas colunas (1.05fr azul profundo, 1fr cinza), altura mínima de 100dvh; abaixo disso, uma coluna na ordem marca, formulário, exemplo (a ordem do HTML, que é também a de leitura). A metade azul (`plate-blue-deep`, chapada, com a logo "sobre escuro" a 20rem no desktop e 15rem no celular, a promessa em Barlow Condensed 700 (1.75rem no celular, 2 a 3rem no desktop) em duas frases, uma por linha, e a leitura de exemplo no pé) tem padding lateral de 40 a 88px. A metade clara centraliza a placa (28rem, limitada a 100%). Ritmo interno da placa em passos de 6px (rótulo para campo e dica), 18px (entre campos), 22px (título para campos e link de troca) e corpo com 28px por 32px (26px embaixo). O alerta de erro vem depois do botão, para campos e botão não saltarem.

Telas internas: a faixa superior ocupa a largura toda, com o conteúdo numa coluna de até 80rem com 16px de margem lateral. A coluna da página (`.page`) é uma grade de uma coluna com 24px entre blocos e 24px acima e 56px abaixo; as telas de configurações e de cadastro do carro usam uma coluna estreita de 36rem. A placa do carro tem até 38rem. Os painéis têm 22px por 24px de padding (24px embaixo). A ordem do painel é fixa e segue o uso: placa do carro, painel "Novo abastecimento" (formulário sempre visível), consumo, "Abastecimentos" (tabela), "Custos e comparações" (grade de gráficos).

O formulário de abastecimento tem quatro colunas (espaço de 16px por 20px): data, km, litros e valor na primeira fileira; combustível, posto, tanque completo e o botão Salvar na segunda. O bloco de consumo tem duas colunas, a leitura com médias (15rem a 20rem) e a série recente (restante), com a lista de valores em largura total embaixo. Os demais gráficos ficam numa grade de duas colunas com 24px de espaço. As telas de configurações e de cadastro usam uma grade de duas colunas, com campos largos em linha inteira.

Pontos de quebra observados: 64rem (formulário em duas colunas; consumo e gráficos em uma coluna), 48rem (a tabela vira fichas) e 30rem (placa de entrada compacta, formulário em uma coluna, botões empilhados, painéis com 18px por 16px, alvos de toque de pelo menos 2.75rem em botões compactos e links de ação). Na placa de entrada, a 30rem o corpo passa a 22px por 20px, a faixa a 16px de padding lateral e o título a 2.25rem.

## Elevation & Depth

Quase plano. A profundidade vem da borda escura de 3px da placa e do painel e de uma única sombra suave.

### Shadow Vocabulary
- **Assentamento da Placa** (`box-shadow: 0 10px 24px -12px rgb(20 22 26 / 0.35)`): somente nas placas de nível de página (placa de entrada e placa do carro), para destacá-las do fundo cinza sem halo. A leitura, por ser uma placa dentro de um painel, a zera (`box-shadow: none`), e o painel nunca tem sombra.

### Named Rules
**The Border Carries Depth Rule.** Os objetos se separam por borda escura, não por sombra. Painéis, campos, alertas, botões, gráficos e a caixa de dica dos gráficos não têm sombra.

## Shapes

Cantos médios na placa, no painel e na leitura (12px) e pequenos nos elementos internos (6px: campos, botões, alerta, confirmação, chip, caixa de marcar e caixa de dica dos gráficos). A faixa azul é cortada pelo canto arredondado da placa (`overflow: hidden`). Bordas inteiras e sólidas: 3px na placa e no painel, 2px em campos, alertas, confirmação, chip, botão secundário, leitura e cabeçalho da tabela; nunca barra de um lado só. A leitura, que fica dentro de um painel de 3px, usa 2px para as duas caixas não disputarem atenção. Barras dos gráficos têm contorno `ink` de 2px.

## Components

### Placa (componente de assinatura)
Painel branco de borda escura com faixa azul no topo. Na faixa, a marca à esquerda e a legenda "km/l" à direita (`justify-content: space-between`, 8px por 20px de padding). Na entrada o rótulo da faixa diz o que a tela é ("Acesso", "Cadastro") e é `aria-hidden`, porque o `h1` logo abaixo já diz isso; a marca do produto fica na metade azul, não na faixa. É a moldura das telas de entrada e a base da placa do carro e da leitura. Ao abrir a tela, a placa de entrada e a placa do carro "assentam": sobem 8px em 420ms com curva `cubic-bezier(0.16, 1, 0.3, 1)`; o conteúdo já está visível e a animação só roda quando o usuário não pede menos movimento. A leitura não anima.

### Leitura de exemplo (telas de entrada)
A mesma peça `.reading` das telas internas, na metade azul: faixa com "Último ciclo" e a legenda "Exemplo", corpo branco com "11,8 km/l" (4.5rem, tinta escura, porque o corpo é branco dentro da metade azul que define texto branco) e uma nota abaixo em `plate-blue-tint` dizendo que o número é de exemplo e que o consumo real é calculado entre dois tanques cheios. É o objeto que só este app tem na tela de entrada; o número é inventado e rotulado como tal, nunca apresentado como dado de alguém.

### Campo de senha
Campo comum com o botão "Mostrar/Ocultar" dentro do canto direito (texto Barlow 600, 0.9375rem, `plate-blue`, sublinhado, altura 2.25rem; o nome acessível muda para "Mostrar senha"/"Ocultar senha"). O campo ganha padding direito de 5.5rem.

### Faixa superior
Faixa azul de largura total no topo das telas internas, a faixa da placa estendida. À esquerda, a marca só em texto (Barlow Condensed 700, 1.375rem, 0.2em, caixa alta, link para o painel, sem a gota); à direita, "Configurações" (link) e "Sair" (botão), os dois com a mesma cara: Barlow 600, 1rem, branco, sublinhado de 1px com deslocamento de 4px (2px no hover). O foco é um contorno branco de 3px, porque o azul sumiria sobre a faixa. No celular a marca cai para 1.125rem.

### Placa do carro
Reutiliza a placa para identificar o veículo (não é seletor: há um carro só). Na faixa, à esquerda, ano e capacidade do tanque (Barlow 600, 0.9375rem) e, à direita, a legenda "km/l". No corpo, o nome do carro como `h1` (2rem) e a placa do veículo (2.25rem), ambos em caracteres de placa, na mesma linha e alinhados pela linha de base, com quebra quando falta largura. Largura até 38rem. Mantém a sombra de assentamento e a animação.

### Painel
Contêiner branco de borda escura de 3px e cantos de 12px, 22px por 24px de padding, sem sombra. O cabeçalho (`.panel__head`) leva o título (`h2` em letra de placa) e, à direita, um controle opcional (o seletor de período), alinhados pela linha de base e com quebra. Cada bloco da tela é um painel; painéis não se aninham: o estado vazio (`.empty`) é texto simples dentro do painel, em `ink` e no máximo 65ch, e o carregamento (`.loading`) é texto em `ink-soft`, peso 600.

### Leitura do consumo (`.reading`)
Assinatura das telas internas: o consumo do último ciclo escrito como placa. Faixa azul com o rótulo "Último ciclo" à esquerda e a data na legenda; corpo branco com o valor em 4rem e a unidade "km/l" em `plate-blue` na mesma linha de base. Borda de 2px, sem sombra. Abaixo dela, as médias (consumo médio e custo médio por km) em lista de definição: linhas de `hairline` de 1px, rótulo em `ink-soft` e valor em letra de placa de 1.25rem, nunca em cartões.
- **Variante de alerta (`.reading--warn`):** quando o último ciclo está fora da faixa, o corpo troca para `amber-tint` e aparece uma nota em `amber-ink`, 1.25rem, peso 700, 1.25 de altura de linha, que explica o aviso e pede para conferir a digitação. O tamanho é o que torna o par legível (4,43:1, só texto grande). A faixa azul e o valor não mudam.

### Chip de alerta (`.flag`)
Na lista de valores em texto do gráfico de consumo, ao lado do ponto fora da faixa: "fora da faixa" em Barlow Condensed 700, 1.25rem, caixa alta, `amber-ink` sobre `amber-tint`, borda inteira de 2px em `amber-ink`, cantos de 6px. É o único chip grande do sistema e só existe para esse estado; a tabela usa a etiqueta pequena `.tag--warn` (texto em `ink`).

### Gráficos
Moldura comum (`ChartFrame`): painel com título (`h2`), frase-resumo em texto (até 65ch, `ink-soft`), o desenho (`aria-hidden`) e "Valores do gráfico" num `<details>` (no consumo só abre sozinho quando há ciclo fora da faixa, onde moram o aviso por data e o botão de revisar; sublinhado em azul de faixa). A lista de valores é uma grade de colunas automáticas de pelo menos 13rem, com linhas de `hairline`. Os tokens dos gráficos ficam em `charts/chartTheme.ts` e apontam para variáveis CSS: série em `plate-blue`, contornos e rótulos em `ink`, eixos em `ink-soft`, grade em `hairline`, fundo de ponto e da caixa de dica em `plate-white`, ponto de alerta em `amber`.
- **Linha** (consumo, preço por litro): traço de 3px em azul de faixa, curva suave; pontos de raio 4 (3.5 no preço) com anel branco de 1.5px; só grade horizontal; altura de 260px no consumo e 220px nos demais. O ponto fora da faixa é maior (raio 8), âmbar com contorno `ink` de 2,5px.
- **Barras** (gasto por mês, gasolina x etanol): preenchimento `plate-blue` com contorno `ink` de 2px; no comparativo, o valor escrito sobre cada barra em letra de placa de 15px. Sem cursor de realce.
- **Caixa de dica:** fundo branco, borda de 2px em `ink`, cantos de 6px, sem sombra, Barlow 14px.
- O período dos gráficos é um seletor (`select`) ao lado do título do bloco de consumo: rótulo em caixa alta, campo de 2.5rem de altura, borda de 2px, hover azul.

### Tabela de abastecimentos
Tabela de dados em largura total, texto de 0.9375rem. Cabeçalho em rótulo (0.75rem, caixa alta, `ink-soft`) com linha de 2px em `ink` embaixo; linhas separadas por `hairline` de 1px; colunas numéricas alinhadas à direita em letra de placa (1.125rem). Sem fundo alternado, sem cartões. A linha pedindo confirmação de exclusão ganha fundo `danger-tint`. A região rola para os lados se preciso, é focável por teclado e tem nome acessível.
- **No celular (até 48rem), a tabela vira fichas:** o cabeçalho sai da vista, cada linha vira uma ficha de três colunas separada por `hairline`, e cada célula traz o próprio rótulo (`data-label`, no estilo de rótulo pequeno). Ordem: data (duas colunas) e combustível; km, litros e valor; preço, posto e tanque; ações em linha inteira. O HTML continua sendo uma `<table>` com papéis explícitos.

### Buttons
- **Shape:** cantos pequenos (6px), largura total, altura 3.25rem.
- **Primary:** fundo Azul de Faixa, texto branco, Barlow Condensed 700 caixa alta.
- **Hover / Focus:** hover escurece para Azul de Faixa Profundo em 160ms; foco com contorno azul de 3px e deslocamento de 2px.
- **Disabled / Loading:** fundo Tinta Suave, cursor de progresso, e o rótulo troca para "Entrando…", "Cadastrando…" ou "Salvando…" durante o envio.
- **Compact:** largura automática, altura 2.25rem (2.75rem no celular), padding de 14px, rótulo de 1.0625rem; base dos botões secundário e de exclusão.
- **Secondary (ghost):** fundo branco, borda de 2px em `ink`, texto `ink`; hover em `ground`; desabilitado em `ink-soft`. Usado em "Cancelar".
- **Destructive (danger):** fundo Vermelho de Erro, hover em `ink`; aparece só no passo de confirmação ("Confirmar exclusão").
- **Terciário (link de ação, `.link-button`):** só texto, sem borda nem fundo: Barlow 600, 1rem, `plate-blue`, sublinhado com deslocamento de 3px, hover em Azul de Faixa Profundo. É o "Editar" e o "Excluir" de cada linha da tabela, para não competir com o botão Salvar nem encher a tabela de caixas; no celular a área de toque chega a 2.75rem.

### Inputs / Fields
- **Style:** altura 3rem, borda de 2px em Tinta, fundo branco, cantos de 6px, rótulo em caixa alta acima; vale para texto, número, data e lista (`select`).
- **Focus:** contorno azul de 3px com deslocamento de 2px; hover troca a borda para Azul de Faixa.
- **Error:** com erro, o campo recebe `aria-invalid="true"` e borda em Vermelho de Erro, e aponta para o alerta por `aria-describedby`.
- **Hint:** dica opcional abaixo do campo em Tinta Suave, ligada ao campo por `aria-describedby` (senha do cadastro, tanque do carro).
- **Caixa de marcar ("Tanque completo", "Avisar quando…"):** o rótulo inteiro é a caixa de borda de 2px, 3rem de altura, texto em Barlow 600 sem caixa alta, caixa de marcar de 1.25rem em azul de faixa; no formulário de abastecimento ganha um espaço em cima equivalente ao rótulo dos vizinhos, para alinhar.

### Formulário
Grade de campos com 16px por 20px de espaço (quatro colunas no abastecimento, duas nas configurações e no cadastro do carro, uma no celular). Alertas de erro ocupam a linha inteira. O botão Salvar fica ao fim da última fileira; ao editar, "Cancelar" (secundário) aparece ao lado. O formulário de abastecimento fica sempre visível no topo e é reaproveitado para editar.

### Alerta de erro e confirmação
- **Erro:** borda inteira de 2px em Vermelho de Erro, fundo Tom de Erro, texto 600; `role="alert"`, com id referenciado pelos campos. Mensagem em português vinda da API.
- **Confirmação de gravação (`.notice`):** borda inteira de 2px em Azul de Faixa, fundo branco, texto 600 em Azul de Faixa Profundo; `role="status"`. Usada em "Configurações salvas."

### Links
Azul de Faixa, peso 600, sublinhado com deslocamento de 3px; hover para Azul de Faixa Profundo.

## Do's and Don'ts

### Do:
- **Do** usar só os tokens de cor deste arquivo, sempre chapados (`plate-blue`, `plate-white`, `ink`, `ground`).
- **Do** definir objetos por borda escura (3px em placas e painéis, 2px em campos e na leitura) e cantos de 6px ou 12px; `hairline` de 1px só para divisórias internas e grades.
- **Do** compor marca, títulos, botões e números de dados em Barlow Condensed 700 caixa alta; rótulos e texto em Barlow.
- **Do** manter foco visível (contorno azul de 3px, branco sobre a faixa azul) em todo elemento interativo e rótulo em todo campo.
- **Do** reservar o âmbar ao estado "fora da faixa": ponto do gráfico, leitura em alerta, chip e etiqueta da tabela, com texto em `amber-ink` (sobre `amber-tint`, só em 1.25rem ou mais e peso 700); mostrar erro com `danger-ink` sobre `danger-tint`.
- **Do** reutilizar `.plate` para identificar o carro e para a leitura do consumo; a marca do produto (logo marcador-C) fica fora da placa, na metade azul das telas de entrada.
- **Do** dar a todo gráfico um resumo e uma lista de valores em texto, e a todo estado vazio uma frase que ensina como começar.
- **Do** manter um único momento de movimento por tela e respeitar `prefers-reduced-motion`.

### Don't:
- **Don't** usar degradês, fundos translúcidos ou brilho; a identidade é de cor chapada.
- **Don't** usar o âmbar como cor decorativa, de botão ou de série de gráfico.
- **Don't** colocar o âmbar puro como texto sobre branco, nem `amber-ink` sobre `amber-tint` abaixo de 1.25rem em peso 700: o contraste não sustenta a leitura.
- **Don't** repetir o gabarito "número grande com rótulo pequeno" em vários cartões do painel; as médias ficam em lista de definição.
- **Don't** redesenhar, recolorir ou repetir a logo como decoração: use só os SVGs de `docs/logo/`, a versão "sobre escuro" sobre azul, e o âmbar só no ponteiro.
- **Don't** aninhar caixas dentro de painéis (o vazio é texto, não uma caixa); a leitura é a única placa dentro de um painel.
- **Don't** usar barras coloridas de um lado só em alertas; use borda inteira.
