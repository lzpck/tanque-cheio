# Editar veículo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Permitir editar nome, placa, ano e capacidade do tanque do carro, e fazer o erro de "litros acima do tanque" apontar para essa edição.

**Architecture:** O backend já tem `PUT /api/vehicles/{id}`; só a mensagem de erro muda. No front-end, o formulário do cadastro vira um componente `VehicleForm` (POST sem carro, PUT com carro), usado pela `VehiclePage` (cadastro) e por uma nova `VehicleEditPage` na rota `/vehicle/edit`. A placa do painel ganha um link "Editar".

**Tech Stack:** Spring Boot + JUnit/MockMvc (backend); React + TypeScript + Vitest + Testing Library + react-router-dom (frontend).

**Spec:** `docs/superpowers/specs/2026-12-05-editar-veiculo-design.md`

## Global Constraints

- Idioma: português do Brasil em textos de tela, mensagens, comentários e docs; nomes de classes, métodos, variáveis e testes em inglês (testes em camelCase, como `litersAboveTankCapacityReturns400`).
- Comentários no código explicam o *porquê*, de forma didática (CLAUDE.md do projeto). Cada tarefa termina com explicação ao dono em linguagem simples: o quê, o porquê e a alternativa descartada.
- Não definir visual novo: reutilizar classes CSS existentes (`panel`, `form-grid`, `field`, `button`, `alert`, `page`, `topbar__link`). Nada de CSS novo, exceto se o link "Editar" for impossível de posicionar sem ele; nesse caso, o mínimo possível e avisar o dono.
- Não revalidar abastecimentos antigos quando a capacidade diminuir (não objetivo).
- O working tree já tem mudanças NÃO commitadas do dono (redesenho dos gráficos, `DashboardPage.tsx`, `DashboardPage.test.tsx`, `global.css` etc.). Nunca usar `git add -A` ou `git add .`: adicionar só os arquivos de cada tarefa e, em `DashboardPage.tsx`/`DashboardPage.test.tsx`, usar `git add -p` para incluir apenas as linhas desta mudança (ou parar e pedir ao dono para commitar o trabalho dele antes da Tarefa 3).

## Review Focus

- Editar e apagar a placa/ano (campo vazio) deve mandar `null`, não `""` nem `0` (Tarefa 2).
- Backend recusa a edição (400, ex.: capacidade inválida): mostrar a mensagem e manter o formulário preenchido, sem navegar (Tarefa 2).
- Abrir `/vehicle/edit` sem ter carro cadastrado: voltar para `/` em vez de mostrar formulário vazio de edição (Tarefa 3).
- Falha ao carregar o carro em `/vehicle/edit`: mostrar o erro, não uma tela em branco (Tarefa 3).
- Depois de salvar a edição, o painel mostra os dados novos (nome e "Tanque de N L") sem recarregar a página à mão (Tarefa 3).

---

### Task 1: Mensagem de erro aponta para a edição do carro

**Files:**
- Modify: `backend/src/main/java/com/tanquecheio/refueling/RefuelingService.java:104-108`
- Test: `backend/src/test/java/com/tanquecheio/refueling/RefuelingIT.java:109-115` (`litersAboveTankCapacityReturns400`)

**Interfaces:**
- Produces: a resposta 400 de litros acima do tanque continua em `$.error`, agora terminando com a dica de editar o carro. O front não depende do texto (ele mostra o que a API mandar).

- [ ] **Step 1: Extend `litersAboveTankCapacityReturns400`** para também exigir `jsonPath("$.error").value(containsString("edite o carro"))` (import estático de `org.hamcrest.Matchers.containsString`).
- [ ] **Step 2: Run** `cd backend && ./mvnw -q test -Dtest=RefuelingIT#litersAboveTankCapacityReturns400` (no Windows: `mvnw.cmd`). Expected: FAIL, mensagem sem "edite o carro". Se o IT precisar de Docker/Postgres, subir o banco como em `docs/decisoes/0004-porta-5433-para-o-postgres-de-desenvolvimento.md`.
- [ ] **Step 3: Alterar a mensagem em `RefuelingService.validate`**, mantendo o texto atual e acrescentando, depois de "Confira se digitou certo", algo como "ou, se o tamanho do tanque estiver errado, edite o carro". A frase final deve conter exatamente `edite o carro`.
- [ ] **Step 4: Run** o mesmo teste, depois `RefuelingIT` inteiro. Expected: PASS.
- [ ] **Step 5: Commit** `git add backend/src/main/java/com/tanquecheio/refueling/RefuelingService.java backend/src/test/java/com/tanquecheio/refueling/RefuelingIT.java && git commit -m "feat: erro de litros acima do tanque sugere editar o carro"`

---

### Task 2: `VehicleForm` compartilhado (cadastro e edição)

**Files:**
- Create: `frontend/src/components/VehicleForm.tsx`
- Create: `frontend/src/components/VehicleForm.test.tsx`
- Modify: `frontend/src/pages/VehiclePage.tsx` (passa a só renderizar o `VehicleForm`)

**Interfaces:**
- Produces: `export default function VehicleForm(props: { vehicle?: Vehicle; submitLabel: string; onSaved: (vehicle: Vehicle) => void }): JSX.Element`
  - Sem `vehicle`: campos vazios, `POST /api/vehicles`.
  - Com `vehicle`: campos preenchidos (`plate`/`year` nulos viram texto vazio; `tankCapacityLiters` vira texto), `PUT /api/vehicles/${vehicle.id}`.
  - Corpo: `VehicleInput` como hoje (nome com `trim`, placa em maiúsculas ou `null`, ano `Number` ou `null`, `tankCapacityLiters: Number`).
  - Erro da API: mostra em `role="alert"`, reabilita o botão, não chama `onSaved`.
  - Renderiza só o `<form>` (sem `<main>`, `<section>` nem título); os rótulos dos campos e o texto de dica do tanque são os da `VehiclePage` atual.
- Consumes: `apiFetch` de `../api/client`, `Vehicle`/`VehicleInput` de `../api/types`.

- [ ] **Step 1: Write the failing tests** em `VehicleForm.test.tsx`, usando `stubFetchByRoute` de `../test/fakeFetch` e `userEvent` como os outros testes de formulário do projeto:
  - `createsVehicleWithPostWhenNoInitialVehicle`: preenche nome "Gol", tanque "50", envia; espera chamada `POST /api/vehicles` com corpo `{"name":"Gol","plate":null,"year":null,"tankCapacityLiters":50}` e `onSaved` chamado com a resposta.
  - `editsVehicleWithPutWhenInitialVehicleGiven`: com `vehicle={id:7,name:"Gol",plate:"ABC1D23",year:2015,tankCapacityLiters:45}`, os campos aparecem preenchidos; trocar tanque para "55" e enviar chama `PUT /api/vehicles/7` com `tankCapacityLiters: 55` e os demais campos mantidos; `onSaved` recebe a resposta.
  - `clearingPlateAndYearSendsNull`: no mesmo carro, apagar placa e ano e enviar manda `plate: null` e `year: null`.
  - `showsApiErrorAndKeepsValuesWhenSaveFails`: rota devolve 400 com `{"error":"A capacidade deve ser de pelo menos 0,01 litro"}` (usar o formato de erro que `apiFetch` já entende; ver `RefuelingForm.test.tsx:29`); espera `role="alert"` com a mensagem, campos ainda preenchidos, `onSaved` não chamado.
- [ ] **Step 2: Run** `cd frontend && npx vitest run src/components/VehicleForm.test.tsx`. Expected: FAIL (módulo não existe).
- [ ] **Step 3: Implement `VehicleForm`** movendo para ele o estado, o `handleSubmit` e o JSX do `<form>` que hoje estão em `VehiclePage`. Escolher método e URL por `vehicle ? PUT /api/vehicles/${vehicle.id} : POST /api/vehicles`. Comentar o porquê de um formulário só (uma regra de campo muda num lugar só).
- [ ] **Step 4: Refatorar `VehiclePage`** para manter `<main className="page page--narrow">`, o `<section className="panel">`, o `<h1>` "Cadastre seu carro" e o parágrafo de abertura, e dentro dele `<VehicleForm submitLabel="Salvar carro" onSaved={onSaved} />`. A assinatura de `VehiclePage` não muda.
- [ ] **Step 5: Run** `npx vitest run` (suíte toda do front) e `npx tsc --noEmit`. Expected: PASS, incluindo `HomePage.test.tsx` (título "Cadastre seu carro" continua existindo).
- [ ] **Step 6: Commit** `git add frontend/src/components/VehicleForm.tsx frontend/src/components/VehicleForm.test.tsx frontend/src/pages/VehiclePage.tsx && git commit -m "refactor: extrai VehicleForm do cadastro do carro"`

---

### Task 3: Página, rota e link "Editar"

**Files:**
- Create: `frontend/src/pages/VehicleEditPage.tsx`
- Create: `frontend/src/pages/VehicleEditPage.test.tsx`
- Modify: `frontend/src/App.tsx` (rota `/vehicle/edit` dentro do grupo protegido, ao lado de `/settings`)
- Modify: `frontend/src/pages/DashboardPage.tsx:165-176` (link na placa) e `frontend/src/pages/DashboardPage.test.tsx`

**Interfaces:**
- Consumes: `VehicleForm` (Tarefa 2) com `submitLabel` e `onSaved`; `apiFetch<Vehicle[]>("/api/vehicles")`.
- Produces: `export default function VehicleEditPage(): JSX.Element`. Carrega `GET /api/vehicles` e usa o primeiro carro (mesma regra da `HomePage`: um carro por usuário). Estados: carregando (`role="status"`), erro (`role="alert"`), lista vazia → `<Navigate to="/" replace />`. Com carro: `<main className="page page--narrow">` + `<section className="panel">` + `<h1>` "Editar carro" + `<VehicleForm vehicle={...} submitLabel="Salvar alterações" onSaved={() => navigate("/")} />`, mais um link "Cancelar" para `/`.
  - A `HomePage` remonta ao voltar para `/` e recarrega o carro do servidor; por isso o painel mostra os dados novos sem estado compartilhado novo.

- [ ] **Step 1: Write the failing tests** em `VehicleEditPage.test.tsx`, dentro de um `MemoryRouter` com `initialEntries={["/vehicle/edit"]}` e rotas `/vehicle/edit` e `/` (esta com um texto marcador, ex.: "PAINEL"):
  - `showsFormFilledWithCurrentVehicle`: `GET /api/vehicles` devolve o carro Gol; o título "Editar carro" aparece e o campo de tanque tem o valor atual.
  - `savingReturnsToHome`: trocar o tanque e enviar (`PUT /api/vehicles/1` devolve o carro atualizado) leva a "PAINEL".
  - `redirectsToHomeWhenUserHasNoVehicle`: lista vazia leva a "PAINEL".
  - `showsErrorWhenLoadingFails`: `GET /api/vehicles` com 500 mostra `role="alert"`.
  Em `DashboardPage.test.tsx`, adicionar `showsEditLinkToVehicleEditPage`: o link com nome "Editar" aponta para `/vehicle/edit` (conferir `href`). Garantir que o teste renderize dentro de um router (os existentes já usam `MemoryRouter`; se algum não usar, envolver).
- [ ] **Step 2: Run** `npx vitest run src/pages/VehicleEditPage.test.tsx src/pages/DashboardPage.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement `VehicleEditPage`** conforme a interface acima; registrar a rota em `App.tsx`.
- [ ] **Step 4: Adicionar o link** `<Link to="/vehicle/edit">Editar</Link>` (import de `react-router-dom`) dentro da `<section className="plate vehicle-plate">` da `DashboardPage`, no `vehicle-plate__body` ou na faixa, com a classe existente que combinar melhor (ex.: `topbar__link`). Se o link ficar feio sem CSS, não inventar estilo: deixar simples e registrar no resumo para o dono ajustar com a skill de design.
- [ ] **Step 5: Run** `npx vitest run` (suíte toda) e `npx tsc --noEmit`. Expected: PASS.
- [ ] **Step 6: Verificar no navegador** (skill `run`): criar carro com tanque 40, abrir "Editar", mudar para 60, salvar; o painel mostra "Tanque de 60 L"; registrar um abastecimento de 55 L, que antes era recusado, e agora passa.
- [ ] **Step 7: Commit** os arquivos desta tarefa; em `DashboardPage.tsx` e `DashboardPage.test.tsx` usar `git add -p` para não levar o trabalho de design não commitado do dono. `git commit -m "feat: tela de edição do carro e link Editar no painel"`

---

## Self-Review

- **Cobertura do design:** itens 1-2 do design → Tarefa 2; itens 3-4 → Tarefa 3; item 5 → Tarefa 1; testes listados no design → Tarefas 1 a 3. O teste `VehicleIT.updateChangesVehicle` já cobre o PUT do backend (muda nome e remove placa); a mudança de capacidade pelo PUT é coberta no teste do passo 6 da Tarefa 3 e no `VehicleForm.test.tsx`.
- **Consistência de tipos:** `VehicleForm` (props `vehicle?`, `submitLabel`, `onSaved`) é definido na Tarefa 2 e usado igual na Tarefa 3; `VehiclePage` mantém a assinatura.
- **Decisões deixadas ao construtor** (como no design): posição exata do link, texto exato da dica no erro, classe CSS do link.
