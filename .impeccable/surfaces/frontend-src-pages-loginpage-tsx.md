---
version: 1
slug: "frontend-src-pages-loginpage-tsx"
primary_target: "frontend/src/pages/LoginPage.tsx"
related_targets: ["frontend/src/pages/RegisterPage.tsx"]
---

# Telas de entrada (login e cadastro)

Modo: Operate. Visitante: dono do carro (ou futuro usuário) criando conta ou entrando para registrar abastecimentos, em geral no computador.
Tarefa: entrar ou criar conta rápido, com erro explicado em português. Sem prova social inventada.
Mundo escolhido pelo dono: Placa Mercosul (sorteada, mantida).

## Direction contract

THESIS: O app é o seu carro: a tela de entrada é uma placa Mercosul (faixa azul, painel branco de borda escura, letras condensadas), e recusa o cartão genérico centralizado com ícone.
OWN-WORLD: Azul de faixa #1f3c88, branco de placa, tinta quase preta, fundo cinza claro #eef0f4; Barlow Condensed 700 em caixa alta para títulos, Barlow para rótulos e texto; âmbar #e5a100 reservado para "fora da faixa" (Tarefa 9); cores chapadas, sem degradê.
STORY: O visitante entende que é o Tanque Cheio pela faixa azul, entra ou cria conta, e vê o erro da API em um alerta de borda inteira.
FIRST VIEWPORT: Placa de 26rem centralizada no cinza; faixa azul com "TANQUE CHEIO" em letras espaçadas no topo, título grande em caixa alta, campos de borda escura de 3rem, botão azul de largura total, link para a outra tela abaixo.
FORM: assigned (placa Mercosul), seed: seed:a3c79988300b9519
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Decisões em aberto
O dashboard (Tarefa 9) herda este mundo: a placa do carro vira o seletor de veículo; números em Barlow Condensed; escada de âmbar só para fora da faixa. Evitar o gabarito "número grande + rótulo pequeno" repetido três vezes (a craft-floor o recusa).
