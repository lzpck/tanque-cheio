# Editar veículo — design curto

Data: 2026-12-05. Tamanho: pequena mudança.

## Intenção e porquê

O dono cadastrou o carro sem saber o tamanho real do tanque. Depois tentou registrar um
abastecimento antigo com mais litros do que o tanque cadastrado e o app recusou. Hoje não há
como corrigir o carro depois de salvo. Ele quer poder editar o veículo.

## Objetivos

- Editar todos os campos do carro: nome, placa, ano e capacidade do tanque (decisão do dono).
- Quando o app recusar litros acima da capacidade, a mensagem de erro indica o caminho da
  correção: editar o tamanho do tanque do carro (decisão do dono).

## Não objetivos

- Não revalidar abastecimentos já salvos quando a capacidade diminuir (a checagem continua
  só ao salvar um abastecimento; decisão minha, sem custo para o caso do dono).
- Não definir o visual das telas: o dono define com outra skill. Reutilizar as classes CSS
  que já existem; nada de estilo novo por conta própria.
- Não excluir o carro nem suportar mais de um carro.

## Restrições

- O backend já tem `PUT /api/vehicles/{id}` com validação completa e checagem de dono
  (`VehicleController.update`, `VehicleService.update`). Não precisa de endpoint novo.
- Regras do CLAUDE.md: explicar cada peça, passos pequenos, testes para regras de negócio,
  comentários que expliquem o porquê.

## Abordagens consideradas

- **A. Formulário compartilhado + página própria (escolhida).** Extrair o formulário da
  `VehiclePage` para um `VehicleForm`, usado no cadastro e na edição; nova rota
  `/vehicle/edit`; link "Editar" na placa do painel. Um formulário só, pouco impacto visual.
- **B. Seção na página de Configurações.** Sem rota nova, mas a correção do tanque ficaria
  longe do registro de abastecimentos; é pouco natural.
- **C. Painel sobre a placa na tela principal.** Não sai da tela, mas mexe muito no painel
  recém-redesenhado e invade o visual que o dono quer decidir depois.

O dono escolheu A.

## Design

1. **`VehicleForm`**: componente com os quatro campos e a lógica de envio. Recebe o carro
   inicial (opcional): sem carro faz `POST /api/vehicles`; com carro faz
   `PUT /api/vehicles/{id}`. Avisa o pai com o carro salvo (`onSaved`). Campos vazios de placa
   e ano continuam virando `null`.
2. **`VehiclePage`** (cadastro) passa a só usar o `VehicleForm`, sem carro inicial.
3. **Nova página/rota `/vehicle/edit`** dentro da área protegida: carrega o carro atual,
   mostra o `VehicleForm` preenchido e, ao salvar, volta para `/`. O estado do carro que a
   `HomePage` mantém precisa refletir a edição (recarregar ao voltar ou atualizar o estado).
4. **Link "Editar"** na placa do painel (`DashboardPage`) apontando para `/vehicle/edit`.
5. **Mensagem de erro** em `RefuelingService.validate`: acrescentar à mensagem de litros
   acima do tanque algo como "Se o tamanho do tanque estiver errado, edite o carro". Texto
   exato fica para o builder, em português, no tom das outras mensagens.

## Testes

- Frontend: o `VehicleForm` faz `POST` sem carro inicial e `PUT` com carro inicial, com os
  campos preenchidos; o link "Editar" aparece no painel e leva à rota.
- Backend: o teste que confere a recusa de litros acima do tanque (`RefuelingIT`) passa a
  conferir a nova mensagem; um teste de integração de edição já existe em `VehicleIT`
  (conferir se cobre mudar a capacidade).

## Deixado para quem for construir

- Nome e posição exatos do link "Editar" dentro da placa, respeitando o estilo atual.
- Como a `HomePage` atualiza o carro depois da edição (recarregar ou atualizar o estado).
- Redação final da mensagem de erro.
