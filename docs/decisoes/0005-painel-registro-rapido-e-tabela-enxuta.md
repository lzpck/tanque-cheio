# 0005. Painel: registro rápido e tabela enxuta

Status: aceita

## Contexto

Uma crítica de design do painel (a página inicial) apontou que o formulário não ajudava a
evitar erro de digitação, que salvar não dava resposta e que a tabela mostrava tudo, sempre,
com uma coluna ("Tanque completo") que quase sempre dizia "Sim".

## Escolhas

- **Formulário com memória.** Mostra "Último km: …" sob o campo de km, já vem com o último
  combustível e posto (aplicados por efeito, só nos campos que a pessoa ainda não tocou; a
  alternativa de trocar a `key` do formulário apagaria o que já foi digitado), limpa-se sozinho depois de salvar e devolve o cursor ao campo de km.
  Analogia: o frentista que já sabe o seu carro e só pergunta quantos litros.
- **Aviso de salvamento.** Uma região `role="status"` diz "Abastecimento salvo." e, quando o
  consumo é recalculado, cita o último ciclo. Some assim que a pessoa digita de novo.
- **Tabela.** Ordem explícita (mais recente primeiro), 10 linhas de início e "Ver todos".
  A coluna "Tanque completo" virou etiqueta de texto só na exceção ("parcial"); ciclos fora
  da faixa ganham a etiqueta "fora da faixa" (texto em tinta, âmbar só na borda e no fundo).
- **Lista de valores do consumo** só abre sozinha quando há ciclo fora da faixa.

## Alternativas

- Validar km menor que o anterior no front: descartado, a regra de negócio fica só no
  backend (um lugar só).
- Apontar o campo errado na mensagem de erro: não dá hoje, a API devolve uma frase só, sem
  dizer o campo. Exigiria mudar o backend.
- Leitura do consumo ao lado do formulário: descartado, o contrato da tela é "registrar
  primeiro, analisar depois".

## Consequências

- As marcas "fora da faixa" da tabela vêm de uma segunda chamada (`/stats/consumption` sem
  filtro de período), para valer também com o filtro de 12 meses. Se ela falhar, a tabela
  aparece sem as marcas.
- O aviso de salvamento só cita o "Último ciclo" quando o número de ciclos ou o último ciclo
  mudou; um abastecimento parcial, por exemplo, não produz km/l novo.
- Depois de salvar uma edição, o foco volta ao campo de km (o botão Salvar some com a edição).
- Limitação conhecida: as marcas da tabela usam só a data do ciclo; dois tanques completos no
  mesmo dia seriam marcados juntos. Corrigir exigiria o id do abastecimento no endpoint de consumo.
