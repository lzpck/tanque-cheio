---
version: 1
slug: "frontend-src-pages-dashboardpage-tsx"
primary_target: "frontend/src/pages/DashboardPage.tsx"
related_targets: ["frontend/src/pages/VehiclePage.tsx","frontend/src/pages/SettingsPage.tsx","frontend/src/components/RefuelingForm.tsx","frontend/src/components/RefuelingTable.tsx","frontend/src/components/AppLayout.tsx"]
---

# Painel (dashboard) e telas internas

Scope: DashboardPage, VehiclePage, SettingsPage, RefuelingForm, RefuelingTable, charts/*, AppLayout. Mode: Operate (code-led).
Audience/job: dono do carro, no computador, logo depois de abastecer: registrar rápido e ver o consumo real e o custo. Vazio ensina; consumo é o número confiável.
Unresolved: nenhum; edição/exclusão de carro fica fora (Tarefa futura).

## Direction contract

THESIS: o painel é o carro identificado pela placa; registrar vem antes de analisar. Recusa o painel padrão de "fileira de cartões com número grande e rótulo pequeno" e a barra lateral de SaaS.
OWN-WORLD: o mundo Placa Mercosul do DESIGN.md, sem tokens novos de cor: faixa e botões em plate-blue, painéis brancos de borda ink 3px, fundo ground, números de dados em Barlow Condensed 700 com algarismos tabulares, rótulos em Barlow caixa alta espaçada. Âmbar só para "consumo fora da faixa" (texto amber-ink sobre amber-tint). Gráficos em cores chapadas dos tokens (plate-blue, ink, ink-soft), nunca âmbar como série.
STORY: o usuário abre o painel, vê qual carro é, lança o abastecimento sem rolar, vê o consumo do último ciclo e a tendência, confere a tabela, e só então explora os demais gráficos. Sem ciclos, a tela diz como começar.
FIRST VIEWPORT (1440x900): faixa superior azul com a marca e "Configurações / Sair" como links; logo abaixo a PLACA do carro (reutiliza .plate, nome, placa, tanque) como identificação do veículo; em seguida o painel "Novo abastecimento" com todos os campos numa linha em duas fileiras e o botão Salvar azul à direita; ao lado ou logo abaixo, o consumo atual em destaque com sua série recente; sem repetir o gabarito número+rótulo em vários cartões.
FORM: "Registro primeiro", posição 3 da lista ordenada, seed:d46433ddb1ffb6fd. Sinal assinatura: o consumo atual escrito como caracteres de placa, e a placa do carro como seletor/identificação do veículo.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
