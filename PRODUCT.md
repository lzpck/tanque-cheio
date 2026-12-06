# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React 18 + TypeScript + Vite no front-end (pasta `frontend/`), Recharts para os gráficos, Vitest + Testing Library para testes. A API é Spring Boot em `backend/` (já pronta). Escolhas já fixadas no plano `docs/superpowers/plans/2026-12-05-tanque-cheio.md`.

## Users

Uma pessoa dona de um carro (o próprio dono do projeto e, no futuro, quem quiser se cadastrar). Usa o app em casa, depois de abastecer, sobretudo no computador; o celular só precisa ser utilizável. O trabalho: registrar cada abastecimento (data, km, litros, valor, combustível, posto, se completou o tanque) e entender quanto o carro consome e quanto custa rodar.

## Product Purpose

Registrar abastecimentos e medir o consumo (km/l) por ciclo de tanque completo, com resumo e gráficos: consumo, preço por litro, custo por km, gasto por mês e gasolina x etanol. Sucesso: o usuário vê o consumo real e percebe erros de digitação (litros acima do tanque, consumo fora da faixa que ele mesmo configurou). Também é um projeto de aprendizado do dono e uma peça de portfólio publicada.

## Positioning

Um diário de abastecimento pessoal e simples, com cálculo de consumo correto (tanque completo, parciais somados) e aviso de consumo fora da faixa configurável por usuário, sem anúncios nem recursos desnecessários.

## Operating Context

Cadastro e login com e-mail e senha (JWT de 1 hora, guardado no `localStorage`). Cada usuário vê só os próprios dados. O registro é feito depois do abastecimento, pela interface web, não no posto. Dados de um único usuário são poucos (dezenas a centenas de registros).

## Capabilities and Constraints

- Idioma da interface, documentação e comentários: português do Brasil. Identificadores de código em inglês (decisão do dono).
- Telas funcionais e simples; o visual é definido com a skill Impeccable a pedido do dono (ele autorizou na Tarefa 8).
- Erros da API chegam em JSON `{"error": "..."}` com mensagem em português; erro 401 limpa a sessão e leva ao login.
- Fora do escopo: recuperação de senha por e-mail, login social, app nativo, domínio próprio.

## Brand Commitments

Nome do produto: "Tanque Cheio". Logo oficial: marcador-C com ponteiro âmbar (kit em `docs/logo/`, regras de uso em `docs/logo/DIRETRIZES.md`). Cores da marca: azul placa #1F3C88, azul profundo #162B63 e âmbar #E5A100 (só no ponteiro). Sem tom de voz obrigatório.

## Evidence on Hand

Nenhum depoimento, cliente ou métrica real. Não inventar prova social, números de usuários ou capturas de tela falsas.

## Product Principles

1. O número do consumo precisa ser confiável e explicável: mostrar de onde ele vem.
2. Entrada de dados rápida e sem erro: validar cedo e explicar o erro em português claro.
3. Estado vazio ensina como começar, em vez de mostrar gráfico quebrado.
4. Simples o bastante para o dono entender e explicar cada tela.

## Accessibility & Inclusion

Nível padrão WCAG AA (contraste, foco visível, rótulos em todos os campos, uso por teclado). Nenhuma necessidade específica adicional informada.
