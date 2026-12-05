# Tanque Cheio - guia de uso da logo

Conceito: um **C** de "Cheio" que também é um **marcador de combustível**; o ponteiro (em forma
de gota) aponta para o cheio. Veja `quadro.png` para a visão geral.

## Arquivos (`docs/logo/svg/`)

| Arquivo | Quando usar |
|---|---|
| `horizontal-cor.svg` | Padrão, em fundo claro (README, documentos, cabeçalhos) |
| `horizontal-sobre-escuro.svg` | Em fundo azul ou escuro (barra do app) |
| `empilhado-*.svg` | Espaços mais quadrados ou altos |
| `simbolo-cor.svg` / `simbolo-sobre-escuro.svg` | Quando o nome já aparece ao lado |
| `simbolo-pequeno-*.svg` | Símbolo abaixo de 32 px (ponteiro mais grosso) |
| `*-azul`, `*-preto`, `*-branco` | Uma cor só (impressão simples, carimbo, marca d'água) |
| `icone-app.svg`, `favicon.svg` | Ícone de app e aba do navegador (fundo azul embutido) |

PNGs prontos em `png/` (imagens para compartilhar) e `web/` (favicon, ícones do app,
`site.webmanifest`). Para colocar no app, siga `web/head.html`.

## Cores

| Nome | HEX | RGB | Uso |
|---|---|---|---|
| Azul placa | `#1F3C88` | 31 60 136 | Anel e nome |
| Azul profundo | `#162B63` | 22 43 99 | Fundos escuros |
| Âmbar | `#E5A100` | 229 161 0 | **Só o ponteiro** |
| Tinta | `#14161A` | 20 22 26 | Versão preta |
| Branco | `#FFFFFF` | - | Anel sobre fundo escuro |

CMYK e Pantone **não foram definidos** (o app é digital). Se for imprimir em gráfica, peça a
conversão profissional a partir do HEX.

## Tamanho mínimo

- Símbolo: **16 px** (use a versão pequena abaixo de 32 px).
- Horizontal: **120 px** de largura. Empilhado: **80 px** de largura (valores recomendados, a partir de estimativa; só o símbolo foi testado em 16 px).

## Espaço livre

Deixe ao redor da logo, em todos os lados, pelo menos a **largura da espessura do anel**
(cerca de 1/5 da altura do símbolo). Não encoste texto ou bordas nessa área.

## Fundos aprovados

Branco e cinza claro (`#EEF0F4`): versão em cor. Azul `#1F3C88`, `#162B63` e preto: versão
"sobre escuro". Em fotos ou fundos com muito ruído, use a versão toda branca ou toda preta.

## Não faça

- Não mude as cores, nem coloque o âmbar em outro lugar.
- Não estique, incline ou gire a logo.
- Não use o nome digitado em outra fonte; use sempre os SVGs (o nome está em curvas).
- Não use a versão em cor sobre azul (o anel azul some): use "sobre escuro".
- Não adicione sombra, brilho ou contorno.

## Como regenerar

```
python docs/logo/gerar_kit.py      # SVGs, PNGs, favicon.ico
python docs/logo/gerar_quadro.py   # quadro.png
```

Requer `pip install fonttools brotli pillow` e o Microsoft Edge instalado (usado só para
transformar SVG em PNG).

## Limites

Sem busca de marca registrada (INPI). A fonte Barlow Condensed é OFL (uso em logo permitido).
