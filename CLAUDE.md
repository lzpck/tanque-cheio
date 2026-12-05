# Tanque Cheio

Aplicação web para registrar abastecimentos de um carro e medir o consumo (km/l), com gráficos.
Stack: backend Java (Spring Boot), front-end React + TypeScript, PostgreSQL, Docker.

## Regra mais importante: este projeto é para o dono APRENDER

O dono já trabalha com Java (versão antiga), mas escrevia a maior parte do código com IA e não
sabe explicar o que o código faz quando está em entrevista de emprego. O objetivo do projeto é
que ele **entenda e consiga explicar** cada parte, não só ter o app pronto.

Em TODAS as sessões, siga estas regras:

1. **Quem escreve o código é a IA; quem explica também é a IA.** Todo código, configuração ou
   decisão feita pela IA precisa vir acompanhado de explicação.
2. **Explique como se o dono não soubesse nada.** Nunca assuma conhecimento prévio de Spring,
   React, Docker, HTTP, JWT, SQL ou qualquer termo técnico. Se usar um termo novo, defina-o
   em uma frase simples, de preferência com uma analogia do dia a dia.
3. **Explique o quê, o porquê e a alternativa.** Para cada peça importante: o que ela faz, por
   que foi feita assim e qual alternativa existia (e por que não foi escolhida).
4. **Passos pequenos.** Faça uma peça por vez e explique antes de seguir para a próxima.
   Não despeje muitos arquivos de uma vez sem explicação.
5. **Fecho de cada etapa: um resumo curto** do que foi feito e de como as peças se encaixam,
   para o dono ter certeza de que entendeu o que está sendo construído.
6. **Comentários no código** devem explicar o *porquê* de forma didática, não repetir o óbvio.
   Em código de ensino, prefira clareza a esperteza.
7. **Registre as decisões.** Decisões de arquitetura ficam em `docs/decisoes/` (um arquivo
   curto por decisão: contexto, escolha, alternativas, consequências).
8. **Se o dono pedir para você parar de explicar tanto, obedeça.** Esta regra é padrão, não
   uma imposição.

Idioma: português do Brasil, em conversas, documentação e comentários. Nomes de classes,
métodos e variáveis em inglês, como é convenção em código Java.

## Escopo (resumo; o design completo fica em `docs/superpowers/specs/`)

- Uso pessoal, com cadastro e login de usuário (o dono quer praticar isso para um app futuro).
  Cada usuário só vê os próprios dados.
- Cadastro do carro: nome, placa, ano, tamanho do tanque (litros). Usado também para detectar
  erros de digitação (litros acima da capacidade do tanque).
- Abastecimento: data, km do odômetro, litros, valor total, combustível, posto, e se o tanque
  foi completado.
- Consumo calculado entre abastecimentos de tanque completo (km rodados / litros somados
  desde o último completo, parciais incluídos). O aviso de consumo fora da faixa é uma
  configuração do usuário: ele escolhe se quer o aviso e quais os valores mínimo e máximo.
- A interface (visual das telas) será definida pelo dono com outra skill; não decidir o
  estilo visual por conta própria.
- Gráficos: consumo (km/l), preço por litro, custo por km, gasto por mês, gasolina x etanol.
- Publicação usando o GitHub Student Pack (Azure e/ou outros créditos). Tudo em Docker para
  não depender de um provedor. Domínio próprio gratuito já foi usado (Name.com), então usar a
  URL padrão do provedor.

## Convenções

- Antes de construir algo novo, siga o fluxo: design aprovado, depois plano, depois código.
- Escreva testes para as regras de negócio (principalmente o cálculo de consumo) e explique
  o que cada teste prova.
