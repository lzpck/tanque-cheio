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

THESIS: A tela de entrada mostra o produto, não só o descreve: metade azul com a logo marcador-C, a promessa em duas frases e UMA leitura de consumo de exemplo (a assinatura do app); metade clara com a placa do formulário. Recusa o cartão solitário e o split-screen de SaaS com lista de benefícios.
OWN-WORLD: Metade esquerda drenched em azul profundo #162b63 com a logo "sobre escuro" (ponteiro âmbar é parte da logo, único âmbar da tela); leitura de exemplo = a mesma peça .reading das telas internas, rotulada "Exemplo", número fictício; texto secundário em plate-blue-tint; direita em cinza #eef0f4 com a placa Mercosul (borda 3px) cuja faixa diz "Acesso"/"Cadastro". Barlow Condensed 700 caixa alta, tudo chapado.
STORY: O visitante lê a promessa, vê como o consumo aparece, e entra (cursor já no e-mail) ou cria conta. Só afirmamos o que o app faz (PRODUCT.md); o número é de exemplo e diz isso.
FIRST VIEWPORT: Desktop (>=60rem): azul 1.05fr / clara 1fr. Logo no topo-esquerda (20rem), promessa de 2-3rem em duas linhas-frase e a leitura de exemplo (22rem) no pé; placa centralizada na direita. Celular: logo e promessa, placa logo em seguida, leitura no fim. Erro aparece depois do botão.
FORM: assigned (placa Mercosul) + extensão de marca, seed: seed:a3c79988300b9519
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Decisões em aberto
O dashboard (Tarefa 9) herda este mundo: a placa do carro vira o seletor de veículo; números em Barlow Condensed; escada de âmbar só para fora da faixa. Evitar o gabarito "número grande + rótulo pequeno" repetido três vezes (a craft-floor o recusa).
