# 0003. Consumo calculado na hora, não armazenado

Status: aceita

## Contexto

O app mostra o consumo (km/l) do carro. Esse número não é algo que o usuário digita: ele
nasce da comparação entre abastecimentos. Precisamos decidir **onde** ele vive: calculado
toda vez que alguém consulta, ou calculado uma vez e guardado no banco.

Conceitos, em uma frase cada:

- **Tanque completo**: o abastecimento em que você enche até o topo. É a única maneira de
  saber quanto combustível foi realmente gasto, porque o tanque volta ao mesmo "nível de
  referência" (a borda).
- **Ciclo**: o trecho entre dois tanques completos. Analogia: medir quanta água você gastou
  entre duas vezes que encheu a jarra até a borda, contando também os copos parciais que
  colocou no meio.
- **Domínio puro**: código de regra de negócio sem banco, sem Spring, sem internet. Só
  recebe dados e devolve dados, então é fácil de testar e explicar.

## Regra (resumo da especificação)

Cada tanque completo, exceto o primeiro, fecha um ciclo:

- km = odômetro do completo atual − odômetro do completo anterior
- litros = soma dos litros de todos os abastecimentos depois do completo anterior, até o
  atual inclusive (parciais entram)
- consumo = km ÷ litros; custo por km = valor pago no ciclo ÷ km

O primeiro completo é só o ponto de partida. Abastecimentos antes dele, e parciais depois
do último completo, ainda não pertencem a nenhum ciclo.

### Exemplo passo a passo

1. Completo aos **10.000 km**. É o ponto de partida; nenhum ciclo ainda.
2. Parcial de **20 L** aos 10.300 km. Não fecha ciclo, só entra na soma: litros = 20.
3. Completo aos **10.600 km** com **30 L**. Fecha o ciclo: litros = 20 + 30 = **50**.
4. km do ciclo = 10.600 − 10.000 = **600**.
5. Consumo = 600 ÷ 50 = **12 km/l**.

Repare que os litros do primeiro completo (os 10.000 km) não entram: eles encheram o
tanque *antes* do trecho medido. Só conta o que foi colocado *depois* da referência.

## Decisão

O consumo é **calculado na hora**, a cada consulta, por `ConsumptionCalculator.cycles(...)`,
a partir da lista de abastecimentos. Nenhum ciclo é gravado no banco.

Detalhes de implementação, todos escolhas simples para o resultado ser previsível:

- Ordenação por odômetro, depois data, depois id (a lista original não é alterada).
- Divisões com 4 casas decimais e arredondamento HALF_UP (o "arredondamento da escola":
  0,55555 vira 0,5556).
- Um ciclo com km ou litros menores ou iguais a zero é pulado (evita divisão por zero), mas
  aquele completo continua sendo o novo ponto de partida para o ciclo seguinte.

## Alternativas

1. **Guardar o ciclo em uma tabela** ao salvar cada abastecimento. Consultas ficariam
   rápidas, mas toda edição, exclusão ou inserção no meio exigiria atualizar os ciclos
   vizinhos. Um esquecimento deixa números velhos e errados no banco.
2. **Tabela materializada / recalculada por gatilhos (triggers) do banco.** Resolve a
   consistência, mas esconde a regra de negócio dentro do banco, difícil de testar, de
   versionar e de explicar numa entrevista.
3. **Recalcular ao gravar** (guardar o resultado, mas refazê-lo em cada escrita). Meio-termo
   que continua com duas fontes da verdade (abastecimentos e ciclos) para manter coerentes.

## Consequências

- Boa: editar, excluir ou inserir um abastecimento no meio nunca deixa número velho, porque
  não há nada guardado para ficar velho. Há uma única fonte da verdade: os abastecimentos.
- Boa: a regra vive num lugar só, em código puro, coberto por testes.
- Boa: o volume é pequeno (os abastecimentos de uma pessoa, algumas centenas ao longo dos
  anos), então recalcular tudo a cada consulta é barato.
- Ruim: o custo cresce com o tamanho do histórico (percorre todos os abastecimentos do
  carro a cada consulta). Para uso pessoal é irrelevante; para milhões de linhas, não seria.
- Ruim: não dá para filtrar ou ordenar por consumo direto no SQL (ex.: "os 5 piores
  ciclos"); isso é feito em memória, depois do cálculo.
