# 0006 - Logo do Tanque Cheio (marcador-C)

Status: aceita (2026-12-05)

## Contexto

O `PRODUCT.md` dizia "sem logo obrigatório". O app já tinha identidade (placa Mercosul, azul
`#1f3c88`, âmbar `#e5a100`, Barlow Condensed) e só um favicon provisório. O dono pediu uma logo.

## Escolha

Um **"C" de Cheio que também é um marcador de combustível**: anel aberto em azul e, dentro dele,
um ponteiro em âmbar com miolo redondo (forma de gota) apontando para a ponta de cima, o lado do
"cheio". O nome "TANQUE CHEIO" usa Barlow Condensed Bold (a fonte do app), desenhado em curvas.
Cores: as que o app já usa. O âmbar fica só no ponteiro.

## Alternativas descartadas

- **Placa com gota**: conversa com o tema da placa, mas parece uma janela de navegador e a gota
  some em 16 px.
- **Tanque com "T" vazado**: simples e forte em tamanho pequeno, mas pode ser lido como caixa de
  correio e a letra T sozinha é genérica.

## Consequências

- Os arquivos ficam em `docs/logo/` (SVG, PNG, ícones web, quadro e guia de uso). Eles são
  **gerados** por `docs/logo/gerar_kit.py`; para mudar uma cor, edite o script e rode de novo.
- O ponteiro tem versão **pequena** (mais grosso) para 16-32 px.
- O app ainda usa o favicon antigo (placa). Trocar é um passo à parte (ver `docs/logo/web/head.html`).
- Não foi feita busca de marca registrada (INPI). Fazer antes de uso comercial.
