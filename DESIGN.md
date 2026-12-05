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
  alert-error:
    backgroundColor: "{colors.danger-tint}"
    textColor: "{colors.danger-ink}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
---

# Design System: Tanque Cheio

## Overview

**Creative North Star: "A Placa Mercosul"**

O app é o carro do usuário. A tela de entrada é uma placa de veículo brasileira: faixa azul no topo com a marca (uma gota de combustível em traço único) e o nome do produto em letras espaçadas, a legenda "km/l" no canto, painel branco de borda escura, título em letra condensada de caixa alta. O mundo foi sorteado e mantido pelo dono. O painel (ainda não construído) herda este mundo: a placa vira o seletor de veículo e os números (km, litros, km/l) usam Barlow Condensed.

A superfície é de ferramenta, no modo Operate: o dono registra abastecimentos depois de abastecer, sobretudo no computador. Por isso o sistema é chapado e legível. Cores sólidas, sem degradê, bordas escuras e grossas, um único momento de movimento. A profundidade vem da borda e de uma sombra suave, não de camadas de vidro ou brilho.

A placa é uma peça genérica e reutilizável (faixa, marca, legenda, caracteres). A moldura das telas de entrada (centralização, largura, respiros) é uma camada específica por cima dela e não deve ser copiada para outras telas.

**Key Characteristics:**
- Azul de faixa, branco de placa e tinta quase preta sobre cinza claro, tudo chapado.
- Barlow Condensed 700 em caixa alta e bem espaçada para marca, título e botão; Barlow para rótulos e texto corrido.
- Bordas escuras de 2px a 3px definem os objetos; cantos pequenos (6px) e médios (12px).
- Algarismos tabulares ativados globalmente, para as colunas de km e litros alinharem nas tabelas futuras.
- Foco por teclado sempre visível (contorno azul de 3px).
- Erro de formulário dito em texto, com borda do campo e `aria-invalid`, nunca só por cor.

## Colors

Paleta de placa: um azul institucional, o branco da chapa, tinta quase preta e um cinza frio de fundo. Âmbar e vermelho de erro são semânticos e raros.

### Primary
- **Azul de Faixa** (`plate-blue`): faixa da placa, botão primário, links, seleção de texto, cursor de digitação, anel de foco e borda dos campos em hover.
- **Azul de Faixa Profundo** (`plate-blue-deep`): hover do botão primário e dos links.
- **Tom de Faixa** (`plate-blue-tint`, `#c9d3f0`): texto secundário sobre a faixa azul; hoje só a legenda "km/l". Não é cor de texto sobre branco nem de preenchimento.

### Secondary
- **Âmbar de Alerta** (`amber`), **Tinta de Âmbar** (`amber-ink`) e **Tom de Âmbar** (`amber-tint`): reservados ao estado "consumo fora da faixa" no painel. Hoje nenhuma tela os usa (`amber-ink` e `amber-tint` ainda sem consumidor; só ficam declarados no CSS). O âmbar puro serve para pontos e preenchimentos; o texto usa sempre `amber-ink` (o âmbar puro sobre branco tem 2,2:1 de contraste), e `amber-tint` é o fundo suave.

### Neutral
- **Branco de Placa** (`plate-white`): fundo da placa e dos campos, texto sobre azul.
- **Tinta** (`ink`): texto principal, borda da placa (3px) e dos campos (2px).
- **Tinta Suave** (`ink-soft`): rótulos, dicas, texto de apoio e fundo do botão desabilitado. Contraste de 5,3:1 sobre o cinza de fundo e 6:1 sobre branco, segundo o comentário do CSS.
- **Cinza de Fundo** (`ground`): fundo do corpo da página.
- **Linha Fina** (`hairline`): divisórias e linhas de tabela do painel. Declarada, ainda sem consumidor nas telas atuais (reservada ao painel, Tarefa 9).
- **Vermelho de Erro** (`danger-ink`) e **Tom de Erro** (`danger-tint`): texto e borda do alerta, borda do campo inválido, e fundo do alerta.

### Named Rules
**The Reserved Amber Rule.** O âmbar significa uma coisa só: consumo fora da faixa configurada pelo usuário. Não decora, não destaca botão, não entra em gráficos como cor de série. Texto em âmbar é sempre `amber-ink`, nunca o âmbar puro sobre branco.

**The Flat Fill Rule.** Toda cor é chapada. Nenhum degradê, nenhum fundo translúcido.

## Typography

**Display Font:** Barlow Condensed (com Arial Narrow, sans-serif), somente peso 700
**Body Font:** Barlow (com system-ui, sans-serif), pesos 400, 500 e 600
**Label/Mono Font:** nenhuma separada; rótulos usam Barlow.

**Character:** A condensada de caixa alta e bem espaçada lembra os caracteres estampados da chapa; a Barlow, da mesma família, mantém o texto de formulário limpo. As fontes são hospedadas no próprio app (woff2 latino, `font-display: swap`); só esses quatro arquivos existem.

### Hierarchy
- **Display** (700, 2.75rem, 0.95, espaçamento 0.12em, caixa alta, `text-wrap: balance`): título da placa (`h1`). Cai para 2.25rem em telas de até 30rem.
- **Wordmark** (700, 1.375rem, 1, 0.2em, caixa alta, Barlow Condensed): nome do produto na faixa azul.
- **Button label** (700, 1.375rem, 1, 0.08em, caixa alta, Barlow Condensed): texto do botão primário.
- **Body** (400, 1rem, 1.5): texto corrido e a frase de troca entre login e cadastro.
- **Input** (500, 1.0625rem): texto digitado nos campos.
- **Label** (600, 0.8125rem, 1.2, 0.1em, caixa alta, cor `ink-soft`): rótulo de campo.
- **Hint** (400, 0.875rem, cor `ink-soft`): dica abaixo do campo, sem caixa alta.
- **Legend** (600, 0.75rem, 1, 0.24em, caixa alta, cor `plate-blue-tint`): sigla "km/l" no canto da faixa, decorativa (`aria-hidden`).

### Named Rules
**The Plate Numerals Rule.** Números de dados (km, litros, km/l, valores) usam Barlow Condensed 700 com algarismos tabulares, como os caracteres de uma chapa.

**The Tabular Everywhere Rule.** `font-variant-numeric: tabular-nums` está ativo globalmente no `body`, de propósito, para as tabelas futuras. Não desligue por componente.

## Layout

Telas de entrada: uma coluna, a placa centralizada na viewport (`display: grid; place-items: center`), altura mínima de 100dvh (100vh como reserva) e margem de 24px por 16px. A placa tem largura de 28rem, limitada a 100% da viewport. Ritmo interno em passos de 6px (rótulo para campo e dica), 18px (entre campos), 22px (título para campos e link de troca) e corpo da placa com 28px por 32px (26px embaixo). Campos e botão ocupam 100% da placa. Ponto de quebra observado: 30rem, onde o corpo passa a 22px por 20px, a faixa a 16px de padding lateral e o título a 2.25rem.

## Elevation & Depth

Quase plano. A profundidade vem da borda escura de 3px da placa e de uma única sombra suave.

### Shadow Vocabulary
- **Assentamento da Placa** (`box-shadow: 0 10px 24px -12px rgb(20 22 26 / 0.35)`): somente na placa, para destacá-la do fundo cinza sem halo.

### Named Rules
**The Border Carries Depth Rule.** Os objetos se separam por borda escura, não por sombra. Campos, alertas e botões não têm sombra.

## Shapes

Cantos médios na placa (12px) e pequenos nos elementos internos (6px: campos, botão, alerta). A faixa azul é cortada pelo canto arredondado da placa (`overflow: hidden`). Bordas inteiras e sólidas (3px na placa, 2px em campos e alerta); nunca barra de um lado só.

## Components

### Placa (componente de assinatura)
Painel branco de borda escura com faixa azul no topo. Na faixa, a marca à esquerda e a legenda "km/l" à direita (`justify-content: space-between`, 8px por 20px de padding). A marca (`.plate__brand`, espaçamento de 10px) é a gota de combustível em SVG (`.plate__mark`, 1.5rem, traço único de 2px em `currentColor`, sem preenchimento, `aria-hidden`) seguida do nome do produto; a gota herda a cor do texto da faixa. É a marca do produto, não um ícone de uso geral: no painel, o seletor de veículo reutiliza `.plate` sem repetir a gota como ícone decorativo. O corpo carrega o título em caracteres de placa. É a moldura das telas de entrada e, no painel, será o seletor de veículo. Ao abrir a tela, a placa "assenta": sobe 8px em 420ms com curva `cubic-bezier(0.16, 1, 0.3, 1)`; o conteúdo já está visível e a animação só roda quando o usuário não pede menos movimento.

### Buttons
- **Shape:** cantos pequenos (6px), largura total, altura 3.25rem.
- **Primary:** fundo Azul de Faixa, texto branco, Barlow Condensed 700 caixa alta.
- **Hover / Focus:** hover escurece para Azul de Faixa Profundo em 160ms; foco com contorno azul de 3px e deslocamento de 2px.
- **Disabled / Loading:** fundo Tinta Suave, cursor de progresso, e o rótulo troca para "Entrando…" ou "Cadastrando…" durante o envio.

### Inputs / Fields
- **Style:** altura 3rem, borda de 2px em Tinta, fundo branco, cantos de 6px, rótulo em caixa alta acima.
- **Focus:** contorno azul de 3px com deslocamento de 2px; hover troca a borda para Azul de Faixa.
- **Error:** com erro, o campo recebe `aria-invalid="true"` e borda em Vermelho de Erro, e aponta para o alerta por `aria-describedby`.
- **Hint:** dica opcional abaixo do campo em Tinta Suave, ligada ao campo por `aria-describedby` (usada na senha do cadastro).

### Alerta de erro
Borda inteira de 2px em Vermelho de Erro, fundo Tom de Erro, texto 600; `role="alert"`, com id referenciado pelos campos. Mensagem em português vinda da API.

### Links
Azul de Faixa, peso 600, sublinhado com deslocamento de 3px; hover para Azul de Faixa Profundo.

## Do's and Don'ts

### Do:
- **Do** usar só os tokens de cor deste arquivo, sempre chapados (`plate-blue`, `plate-white`, `ink`, `ground`).
- **Do** definir objetos por borda escura (3px nos painéis, 2px nos campos) e cantos de 6px ou 12px.
- **Do** compor marca, títulos, botões e números de dados em Barlow Condensed 700 caixa alta; rótulos e texto em Barlow.
- **Do** manter foco visível (contorno azul de 3px) em todo elemento interativo e rótulo em todo campo.
- **Do** reservar o âmbar ao estado "fora da faixa" do painel, com texto em `amber-ink`, e mostrar erro com `danger-ink` sobre `danger-tint`.
- **Do** reutilizar `.plate` para o seletor de veículo do painel, mantendo a gota só na marca da faixa de entrada.
- **Do** manter um único momento de movimento por tela e respeitar `prefers-reduced-motion`.

### Don't:
- **Don't** usar degradês, fundos translúcidos ou brilho; a identidade é de cor chapada.
- **Don't** usar o âmbar como cor decorativa, de botão ou de série de gráfico comum.
- **Don't** colocar o âmbar puro como texto sobre branco: o contraste não sustenta a leitura.
- **Don't** repetir o gabarito "número grande com rótulo pequeno" em vários cartões do painel.
- **Don't** reusar a gota como ícone decorativo em botões, cartões ou títulos do painel.
- **Don't** usar barras coloridas de um lado só em alertas; use borda inteira.
