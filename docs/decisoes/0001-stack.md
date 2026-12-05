# 0001 - Stack do projeto (Spring Boot, React, PostgreSQL, Docker)

Status: aceita (2026-12-05)

## Contexto

O Tanque Cheio registra abastecimentos e calcula o consumo (km/l), com gráficos e login de
usuário. O dono já conhece Java (versão antiga) e quer **entender e saber explicar** cada
peça em entrevistas. O app também será publicado na nuvem com créditos do GitHub Student
Pack, sem ficar preso a um provedor.

## Escolha

- **Back-end: Java 21 + Spring Boot 3.5 (Maven).** Spring Boot é um "kit pronto" em cima do
  Java: traz servidor web embutido, injeção de dependências e configuração automática, então
  você escreve as regras do app e não a infraestrutura. Java 21 é versão LTS (suporte longo).
  Maven é a ferramenta que baixa as bibliotecas e compila (`pom.xml` é a lista de compras).
- **Front-end: React + TypeScript.** React monta telas a partir de pequenos componentes
  reutilizáveis; TypeScript é JavaScript com tipos, que pega erros antes de rodar.
- **Banco: PostgreSQL 16.** Banco relacional (tabelas ligadas por chaves), gratuito, muito
  usado no mercado e disponível em todo provedor de nuvem. Esquema versionado com **Flyway**:
  cada mudança no banco é um arquivo SQL numerado (migration), como o "histórico de commits"
  do banco.
- **Docker.** Empacota cada peça com tudo que ela precisa ("marmita lacrada"), rodando igual
  na sua máquina e na nuvem. No desenvolvimento, o `docker-compose.yml` sobe o PostgreSQL.
- **Testes de integração com Testcontainers.** Biblioteca que sobe um PostgreSQL real e
  descartável no Docker durante o teste.

## Alternativas consideradas

| Peça | Alternativa | Por que não |
|---|---|---|
| Spring Boot | Quarkus, Micronaut, Node/Express, Django | Spring Boot é o padrão do mercado Java e o dono já vem do Java; ajuda diretamente na carreira. |
| Spring Boot 4 | versão mais nova | Muito recente, com mudanças grandes nos módulos e menos material de estudo; a 3.5 tem documentação abundante. |
| React | Angular, Vue | React tem o maior ecossistema e mais vagas; Angular é mais pesado para um app pequeno. |
| PostgreSQL | MySQL, SQLite, MongoDB | Dados são tabulares e relacionais (usuário > carro > abastecimentos); SQLite não serve bem a vários usuários na nuvem; MongoDB não traz vantagem aqui. |
| Flyway | `ddl-auto=update` do Hibernate, Liquibase | `update` altera o banco sem deixar registro e é arriscado; Liquibase é mais verboso. |
| Docker | instalar tudo na máquina/VM à mão | Difícil de reproduzir e amarra a um provedor. |
| Testcontainers | banco H2 em memória | H2 se comporta diferente do PostgreSQL e pode esconder bugs reais. |

## Consequências

- Precisamos do Docker rodando para os testes de integração (aceitável: já é requisito do projeto).
- Como o Spring Security fica ativo desde já, toda rota exige login por padrão; o health check
  é liberado explicitamente (`SecurityConfig`, provisório até a Task 2).
- Trocar de provedor de nuvem é simples, pois tudo é container.
- Mais peças para aprender (Spring, React, Docker); por isso cada etapa vem explicada.
