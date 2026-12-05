# Tanque Cheio — Design

Data: 2026-12-05. Status: aprovado pelo dono em 2026-12-05, com os ajustes registrados abaixo.

## Intenção e porquê

O dono quer registrar os abastecimentos do próprio carro e medir o consumo, vendo gráficos.
Mais importante: quer **aprender**. Hoje trabalha com Java (versão antiga), escreve a maior
parte do código com IA e não consegue explicar o que o código faz em entrevistas. O projeto é
um veículo de aprendizado que também vira peça de portfólio publicada.

Decisão do dono: a IA escreve o código e explica tudo de forma didática, como se ele não
soubesse nada (regra registrada no `CLAUDE.md` do projeto).

## Objetivos

- Cadastro e login de usuário; cada usuário vê só os próprios dados.
- Cadastro do carro (nome, placa, ano, capacidade do tanque em litros).
- Registro de abastecimentos feito depois, pela interface web (não no posto).
- Cálculo do consumo (km/l) por ciclo de tanque completo.
- Gráficos: consumo, preço por litro, custo por km, gasto por mês, gasolina x etanol.
- Publicação online usando benefícios do GitHub Student Pack.
- Cada etapa termina com explicação didática e um resumo curto, para o dono entender o que
  está sendo construído (mesmo que seja através da IA).
- Configuração por usuário do aviso de consumo fora da faixa (ligar/desligar, mínimo e máximo).

## Não objetivos

- Registro rápido no posto / app de celular nativo (possível no futuro, a API serve a isso).
- Vários carros por usuário na primeira versão (ver "Deixado ao construtor").
- Recuperação de senha por e-mail, login social, perfis de permissão.
- Domínio próprio (o benefício gratuito da Name.com já foi usado).

## Anti-objetivos (seria fracasso mesmo funcionando)

- Código que o dono não consegue explicar.
- Muitas funções, pouca compreensão: preferir pouco escopo entendido a fundo.
- Ficar preso a um provedor de nuvem cujo crédito acaba.

## Abordagens consideradas

- **A. Spring Boot único com telas no servidor (Thymeleaf) + Chart.js.** Um projeto só, mais
  simples. Descartada pelo dono.
- **B. API Spring Boot + front-end React separado (escolhida pelo dono).** Duas peças,
  interface mais fluida, API reaproveitável por um futuro app. Custo: mais código.
- **C. Vaadin (interface toda em Java).** Gráficos prontos são pagos e os componentes são
  rígidos para dashboards. Descartada.

## Decisões do dono

- Backend em Java.
- Abordagem B: API + front-end separado.
- Cadastro e login de usuário (para praticar autenticação).
- Cálculo do consumo por tanque completo, com parciais somados.
- Gráficos propostos aprovados.
- Uso pessoal, rodando também publicado usando o Student Pack.

## Escolhas da IA (o dono pode trocar)

- Spring Boot + Spring Security, API REST, autenticação por token (JWT), senha com hash (BCrypt).
- React + TypeScript + Vite; biblioteca de gráficos Recharts.
- PostgreSQL em Docker; versionamento do banco com migrações (Flyway).
- Tudo empacotado em Docker (Docker Compose localmente) para ser portátil entre provedores.
- Publicação inicial no Azure com o crédito do Student Pack, mantendo portabilidade. Os benefícios
  do Pack mudam; o construtor deve conferir em education.github.com/pack antes de decidir.
- Testes automatizados nas regras de negócio, principalmente no cálculo de consumo.

## Regras de negócio

**Abastecimento:** data, km do odômetro, litros, valor total (o preço por litro é calculado),
combustível (gasolina, etanol, diesel, GNV...), posto (texto livre, opcional) e a marca
"tanque completo" (sim/não).

**Consumo por ciclo.** Um ciclo fecha em cada abastecimento marcado como completo.
Consumo = (km do abastecimento completo atual − km do abastecimento completo anterior) ÷
(soma dos litros de todos os abastecimentos depois do completo anterior, até o atual inclusive).
Exemplo: completo aos 10.000 km; parcial de 20 L; completo aos 10.600 km com 30 L →
600 ÷ 50 = 12 km/l. O primeiro completo é só o ponto de partida e não gera consumo.

**Validações e avisos:**
- Litros acima da capacidade do tanque do carro: a API recusa o registro com mensagem clara
  (escolha da IA: um tanque não comporta mais que sua capacidade, então é quase sempre erro).
- O km deve ser maior que o do abastecimento anterior (em ordem de data).
- Consumo fora da faixa configurada pelo usuário gera aviso visível, e o ciclo pode ser
  corrigido ou excluído. O usuário decide se quer o aviso e quais os valores mínimo e máximo
  (decisão do dono). Valores iniciais sugeridos: aviso ligado, 3 e 40 km/l.
- Editar ou excluir um abastecimento recalcula os ciclos afetados.

**Gráficos:** consumo e custo por km usam ciclos completos. Preço por litro e gasto por mês
usam todos os registros, parciais incluídos. Gasolina x etanol compara o custo por km real
de cada combustível.

## Escolhas da IA para os detalhes (o dono pode trocar)

Estas respostas vieram da revisão do documento. São escolhas minhas, não decisões do dono.

**Consumo e dados**
- O consumo é calculado na hora, a partir dos abastecimentos, e não armazenado. Assim, editar,
  excluir ou inserir um registro no meio da sequência nunca deixa números velhos para trás.
  Para o volume de uma pessoa, a consulta é barata.
- Os abastecimentos são ordenados por km (desempate por data). Antes do primeiro "completo",
  os registros contam só para gasto e preço. Se o último registro for parcial, os litros dele
  ficam "pendentes" e aparecem no próximo ciclo.
- "Excluir o ciclo" significa excluir ou corrigir os abastecimentos que o formam. Não há campo
  "ignorar ciclo" na primeira versão. A faixa de aviso é configurável pelo usuário (ver acima).
- Ciclos com mais de um combustível entram na média geral, mas ficam fora da comparação
  gasolina x etanol, que só usa ciclos de um combustível só.
- Resumo: "Média" é a média de todos os ciclos (litros totais e km totais), "Último" é o último
  ciclo e "R$/km" é a média geral. Os gráficos mostram todo o histórico, com opção de filtrar
  pelos últimos 12 meses. A tabela é ordenada do mais recente para o mais antigo.
- Odômetro sempre em km. Data sem hora. Valor em reais com 2 casas, litros com 3 casas, preço por
  litro calculado e arredondado só na exibição.

**Segurança**
- Token JWT de curta duração (1 hora), guardado no `localStorage` por simplicidade. O risco
  disso (XSS) e a alternativa (cookie httpOnly) são explicados ao dono. Sem refresh token na
  primeira versão. Cadastro aberto, com limite de tentativas de login.

**Publicação**
- Uma única máquina virtual no Azure com Docker Compose (API, front-end e PostgreSQL), para
  gastar pouco do crédito, em vez de serviços gerenciados caros. Backup com `pg_dump` periódico.
  O construtor confirma o crédito real antes de decidir.

**Ordem de entrega (cada etapa vem com explicação didática)**
1. Base do projeto e login, com cadastro do carro.
2. Abastecimentos e cálculo de consumo, com testes.
3. Gráficos e resumo.
4. Publicação.

As explicações didáticas ficam na conversa, nos comentários do código e em `docs/decisoes/`.

## Tela principal (esboço)

```
┌ Resumo ─────────────────────────────────────┐
│ Média: 11,8 km/l   Último: 12,3   R$/km 0,52│
├ Consumo (km/l) ─────────────────────────────┤
├ Preço/litro ──────┬ Gasto por mês ──────────┤
├ Abastecimentos (tabela) ── [+ Novo] ────────┤
└─────────────────────────────────────────────┘
```

Além dela: telas de cadastro, login, cadastro do carro e formulário de abastecimento.

## Restrições

- Uso pessoal, baixo volume de dados.
- Custo de hospedagem coberto pelos créditos do Student Pack, que expiram: manter portabilidade.
- Idioma da interface e da documentação: português do Brasil.

## Deixado ao construtor

- Estrutura de pacotes e módulos, formato exato da API, esquema do banco.
- Escolha do serviço Azure (ou outro) e pipeline de deploy (GitHub Actions).
- Estilo visual da interface: o dono vai defini-lo com outra skill. O plano deve tratar a
  interface como camada a ser desenhada depois, sem inventar o visual.
- Vários carros por usuário: o modelo de dados pode prever; a primeira interface pode tratar um
  carro só.
