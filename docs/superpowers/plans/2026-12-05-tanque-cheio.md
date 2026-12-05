# Tanque Cheio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aplicação web com login para registrar abastecimentos de um carro, calcular o consumo por ciclo de tanque completo e mostrar gráficos, publicada no Azure.

**Architecture:** Monorepo com `backend/` (API REST Spring Boot + PostgreSQL) e `frontend/` (React + TypeScript). O consumo é calculado na hora por uma classe de domínio pura (`ConsumptionCalculator`), sem guardar ciclos no banco. Tudo roda em Docker Compose, local e na VM do Azure.

**Tech Stack:** Java 21, Spring Boot 3, Spring Security + JWT, Spring Data JPA, Flyway, PostgreSQL 16, Testcontainers, JUnit 5; React 18, TypeScript, Vite, Recharts, Vitest + Testing Library; Docker Compose; GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-05-tanque-cheio-design.md`

## Global Constraints

- Regra didática do `CLAUDE.md`: todo passo é explicado como se o dono não soubesse nada (o quê, o porquê, a alternativa); cada tarefa termina com um resumo curto; decisões de arquitetura vão para `docs/decisoes/NNNN-titulo.md`.
- Idioma de conversa, docs e comentários: português do Brasil. Identificadores de código em inglês.
- Odômetro sempre em km (inteiro). Data sem hora (`LocalDate`). Valor total em reais, `NUMERIC(10,2)`. Litros `NUMERIC(8,3)`. Preço por litro calculado, arredondado só na exibição.
- Token JWT dura 1 hora, sem refresh token, guardado no `localStorage`. Senha com BCrypt. Cadastro aberto, com limite de tentativas de login.
- Cada usuário só acessa os próprios dados; acesso a dado de outro usuário responde 404.
- Consumo calculado na hora; abastecimentos ordenados por km (desempate por data, depois id).
- Aviso de consumo fora da faixa é configuração do usuário: ligado por padrão, mínimo 3 e máximo 40 km/l.
- Interface sem estilo visual próprio: telas funcionais e simples. O visual será definido pelo dono com outra skill.
- Tudo em Docker para ser portátil entre provedores. Domínio próprio fora do escopo.

## Review Focus

1. Dois abastecimentos com o mesmo km no mesmo carro: a API recusa o segundo (provável duplicata).
2. Carro sem nenhum abastecimento completo (ou só um): estatísticas e gráficos voltam vazios, sem erro.
3. Excluir ou editar um abastecimento no meio da sequência: o consumo dos ciclos vizinhos é recalculado na próxima consulta.
4. Usuário A tenta ler, editar ou excluir carro ou abastecimento do usuário B: recebe 404.
5. Configuração do aviso com mínimo maior ou igual ao máximo, ou valores não positivos: a API recusa com 400.

---

## File Structure

```
backend/pom.xml
backend/src/main/java/com/tanquecheio/
  TanqueCheioApplication.java
  auth/        User, UserRepository, AuthController, AuthService, JwtService, JwtAuthFilter, SecurityConfig, LoginRateLimiter
  settings/    UserSettings, UserSettingsRepository, SettingsController
  vehicle/     Vehicle, VehicleRepository, VehicleController, VehicleService
  refueling/   Refueling, FuelType, RefuelingRepository, RefuelingController, RefuelingService
  consumption/ ConsumptionCalculator, Cycle   (puro, sem Spring)
  stats/       StatsController, StatsService, resposta de resumo e dos gráficos
backend/src/main/resources/db/migration/V1__...sql (uma migração por tarefa que mexe no banco)
backend/src/test/java/com/tanquecheio/... (espelha main)
frontend/  (Vite) src/api, src/auth, src/pages, src/components, src/charts
docker-compose.yml, docker-compose.prod.yml, backend/Dockerfile, frontend/Dockerfile
.github/workflows/ci.yml
docs/decisoes/
```

---

### Task 1: Base do projeto (repositório, backend, banco, Docker)

**Files:**
- Create: `backend/pom.xml`, `TanqueCheioApplication.java`, `backend/src/main/resources/application.yml`, `docker-compose.yml`, `.gitignore`, `docs/decisoes/0001-stack.md`
- Test: `backend/src/test/java/com/tanquecheio/HealthIT.java`

**Interfaces:**
- Produces: `GET /api/health` responde 200 com `{"status":"ok"}` sem autenticação; classe base de teste `AbstractIT` (Testcontainers PostgreSQL + `@SpringBootTest` com `MockMvc`) usada por todos os testes de integração; Flyway ativo com migrações em `db/migration`.

- [ ] **Step 1: `git init` na raiz, criar `.gitignore` (Java, Node, `.env`) e commit inicial dos docs existentes.**
- [ ] **Step 2: Write the failing test `HealthIT.healthReturnsOk()`**: `GET /api/health` → status 200 e `$.status == "ok"`.
- [ ] **Step 3: Run `mvn -f backend test -Dtest=HealthIT`. Expected: FAIL (projeto ou endpoint inexistente).**
- [ ] **Step 4: Criar o projeto Spring Boot (Web, Security, Data JPA, Validation, Flyway, PostgreSQL, Testcontainers), `AbstractIT` e o controller de health.** `docker-compose.yml` sobe só o PostgreSQL 16 para desenvolvimento (porta 5432, volume nomeado).
- [ ] **Step 5: Run `mvn -f backend test -Dtest=HealthIT`. Expected: PASS.**
- [ ] **Step 6: Escrever `docs/decisoes/0001-stack.md` (por que Spring Boot, React, PostgreSQL, Docker, com as alternativas) e explicar ao dono o que é cada peça.**
- [ ] **Step 7: Commit.**

### Task 2: Cadastro, login e proteção da API

**Files:**
- Create: `auth/*` (ver File Structure), `V1__users.sql`, `docs/decisoes/0002-autenticacao-jwt.md`
- Test: `auth/AuthIT.java`, `auth/JwtServiceTest.java`, `auth/LoginRateLimiterTest.java`

**Interfaces:**
- Consumes: `AbstractIT` (Task 1).
- Produces: `POST /api/auth/register` body `{name, email, password}` → 201; e-mail repetido → 409; senha com menos de 8 caracteres → 400. `POST /api/auth/login` body `{email, password}` → 200 `{token}`; credenciais erradas → 401; mais de 5 falhas em 15 minutos por e-mail → 429. `JwtService.generate(User): String` e `JwtService.extractUserId(String): Long`. Toda rota fora de `/api/auth/**` e `/api/health` exige `Authorization: Bearer <token>` (sem token → 401). `CurrentUser.id(): Long` lê o usuário do contexto de segurança.

- [ ] **Step 1: Write failing tests** em `AuthIT`: `registerThenLoginReturnsToken`, `duplicateEmailReturns409`, `shortPasswordReturns400`, `wrongPasswordReturns401`, `protectedRouteWithoutTokenReturns401`, `protectedRouteWithValidTokenReturns200`; `JwtServiceTest.expiredTokenIsRejected` (relógio injetável, 1 hora de validade); `LoginRateLimiterTest.blocksAfterFiveFailures`.
- [ ] **Step 2: Run `mvn -f backend test -Dtest='AuthIT,JwtServiceTest,LoginRateLimiterTest'`. Expected: FAIL.**
- [ ] **Step 3: Implement** `User` (id, name, email único em minúsculas, passwordHash, createdAt), `AuthService.register/login`, `JwtService` (HS256, segredo vindo da variável `JWT_SECRET`, 1 hora), `JwtAuthFilter`, `SecurityConfig` (stateless, CORS liberando a origem do front configurada por `CORS_ORIGIN`), `LoginRateLimiter` em memória.
- [ ] **Step 4: Run os mesmos testes. Expected: PASS.**
- [ ] **Step 5: Escrever `0002-autenticacao-jwt.md` (hash BCrypt, JWT, riscos do `localStorage` e a alternativa do cookie httpOnly) e explicar cada conceito ao dono.**
- [ ] **Step 6: Commit.**

### Task 3: Cadastro do carro

**Files:**
- Create: `vehicle/*`, `V2__vehicles.sql`
- Test: `vehicle/VehicleIT.java`

**Interfaces:**
- Consumes: `CurrentUser.id()` e `AbstractIT` com helper `registerAndLogin(): String` (token), a criar em `AbstractIT` se não existir.
- Produces: `Vehicle` (id, userId, name, plate nullable, year nullable, tankCapacityLiters `BigDecimal` > 0). Rotas `GET/POST /api/vehicles`, `GET/PUT/DELETE /api/vehicles/{id}`. Dado de outro usuário → 404. `VehicleService.getOwned(Long vehicleId, Long userId): Vehicle` (lança `NotFoundException`) usado pelas tarefas seguintes. Excluir o carro apaga seus abastecimentos (cascata no banco).

- [ ] **Step 1: Write failing tests**: `createAndListVehicle`, `capacityMustBePositive` (400), `otherUsersVehicleReturns404` (GET, PUT e DELETE; Review Focus 4), `deleteRemovesVehicle`.
- [ ] **Step 2: Run `mvn -f backend test -Dtest=VehicleIT`. Expected: FAIL.**
- [ ] **Step 3: Implement** entidade, repositório filtrando sempre por `userId`, serviço e controller.
- [ ] **Step 4: Run. Expected: PASS.**
- [ ] **Step 5: Explicar o que é JPA/ORM e por que todo acesso filtra por usuário. Commit.**

### Task 4: Configuração do aviso de consumo

**Files:**
- Create: `settings/*`, `V3__user_settings.sql`
- Test: `settings/SettingsIT.java`

**Interfaces:**
- Consumes: `CurrentUser.id()`.
- Produces: `UserSettings` (userId, alertEnabled `boolean` padrão true, minKmPerLiter `BigDecimal` padrão 3, maxKmPerLiter `BigDecimal` padrão 40). `GET /api/settings` (cria com os padrões se não existir) e `PUT /api/settings`; `min` ≤ 0, `max` ≤ 0 ou `min >= max` → 400. `SettingsService.forUser(Long userId): UserSettings`.

- [ ] **Step 1: Write failing tests**: `getReturnsDefaultsForNewUser` (true, 3, 40), `putUpdatesValues`, `minGreaterOrEqualMaxReturns400`, `nonPositiveValuesReturn400` (Review Focus 5).
- [ ] **Step 2: Run `mvn -f backend test -Dtest=SettingsIT`. Expected: FAIL.**
- [ ] **Step 3: Implement** entidade, validação e controller.
- [ ] **Step 4: Run. Expected: PASS.**
- [ ] **Step 5: Commit.**

### Task 5: Cálculo do consumo (domínio puro)

**Files:**
- Create: `consumption/ConsumptionCalculator.java`, `consumption/Cycle.java`, `docs/decisoes/0003-consumo-calculado-na-hora.md`
- Test: `consumption/ConsumptionCalculatorTest.java`

**Interfaces:**
- Consumes: `Refueling` fica definido na Task 6; esta tarefa usa um `record RefuelingData(long id, LocalDate date, int odometerKm, BigDecimal liters, BigDecimal totalPrice, FuelType fuelType, boolean fullTank)` em `consumption/`, sem JPA. `FuelType` (enum `GASOLINE, ETHANOL, DIESEL, CNG`) é criado aqui em `refueling/FuelType.java`.
- Produces: `ConsumptionCalculator.cycles(List<RefuelingData> all): List<Cycle>` (ordena por km, depois data, depois id). `Cycle(long endRefuelingId, LocalDate endDate, int km, BigDecimal liters, BigDecimal cost, BigDecimal kmPerLiter, BigDecimal costPerKm, Set<FuelType> fuels)`. `kmPerLiter = km / liters` e `costPerKm = cost / km`, ambos com 4 casas e arredondamento HALF_UP.

Regras: o primeiro completo é só ponto de partida. Cada completo seguinte fecha um ciclo com `km = odômetro atual − odômetro do completo anterior` e `liters`/`cost` somando todos os abastecimentos depois do completo anterior até o atual, inclusive. Abastecimentos antes do primeiro completo e parciais depois do último completo não geram ciclo.

- [ ] **Step 1: Write failing tests** em `ConsumptionCalculatorTest`: `exampleFromSpecGives12KmPerLiter` (completo 10000 km; parcial 20 L; completo 10600 km com 30 L → 1 ciclo, `km=600`, `liters=50.000`, `kmPerLiter=12.0000`); `firstFullGeneratesNoCycle`; `noFullGivesEmptyList`; `onlyOneFullGivesEmptyList` (Review Focus 2); `trailingPartialIsIgnored`; `partialsBeforeFirstFullAreIgnored`; `unsortedInputIsSortedByOdometer`; `insertingRecordInTheMiddleChangesNeighbourCycles` (Review Focus 3); `cycleWithTwoFuelsListsBoth`.
- [ ] **Step 2: Run `mvn -f backend test -Dtest=ConsumptionCalculatorTest`. Expected: FAIL.**
- [ ] **Step 3: Implement `cycles(...)`**: ordenar, percorrer acumulando litros e custo desde o último completo.
- [ ] **Step 4: Run. Expected: PASS.**
- [ ] **Step 5: Escrever `0003-consumo-calculado-na-hora.md` (calcular na consulta ou guardar; por que escolhemos calcular) e explicar o algoritmo com o exemplo ao dono. Commit.**

### Task 6: Abastecimentos (CRUD e validações)

**Files:**
- Create: `refueling/*`, `V4__refuelings.sql`
- Test: `refueling/RefuelingIT.java`

**Interfaces:**
- Consumes: `VehicleService.getOwned`, `AbstractIT.registerAndLogin()`.
- Produces: `Refueling` (id, vehicleId, date, odometerKm, liters, totalPrice, fuelType, station nullable, fullTank). Rotas `GET/POST /api/vehicles/{vehicleId}/refuelings`, `PUT/DELETE /api/vehicles/{vehicleId}/refuelings/{id}`. `GET` ordena do mais recente para o mais antigo (data desc, km desc) e devolve também `pricePerLiter`. `RefuelingService.listForVehicle(Long vehicleId): List<RefuelingData>` (usado por `stats`).

Validações (400 com mensagem em português): `liters > 0`; `totalPrice > 0`; `odometerKm >= 0`; `liters` maior que `tankCapacityLiters` do carro é recusado; km repetido no mesmo carro é recusado (Review Focus 1); para o registro com data D e km K, é recusado se existir outro com data anterior e km maior ou igual, ou data posterior e km menor ou igual. Dado de outro usuário → 404 (Review Focus 4).

- [ ] **Step 1: Write failing tests**: `createRefuelingReturnsPricePerLiter`, `litersAboveTankCapacityReturns400`, `litersEqualToCapacityIsAccepted`, `duplicateOdometerReturns400`, `odometerLowerThanEarlierDateReturns400`, `odometerHigherThanLaterDateReturns400`, `zeroOrNegativeValuesReturn400`, `listIsSortedNewestFirst`, `editAndDeleteWork`, `otherUsersVehicleRefuelingsReturn404`.
- [ ] **Step 2: Run `mvn -f backend test -Dtest=RefuelingIT`. Expected: FAIL.**
- [ ] **Step 3: Implement** entidade, serviço com as validações acima e controller. Ao editar, a checagem de km ignora o próprio registro.
- [ ] **Step 4: Run. Expected: PASS.**
- [ ] **Step 5: Commit.**

### Task 7: Estatísticas e dados dos gráficos

**Files:**
- Create: `stats/*`
- Test: `stats/StatsServiceTest.java`, `stats/StatsIT.java`

**Interfaces:**
- Consumes: `ConsumptionCalculator.cycles`, `RefuelingService.listForVehicle`, `SettingsService.forUser`, `VehicleService.getOwned`.
- Produces, todas em `GET /api/vehicles/{vehicleId}/stats/...` com parâmetro opcional `months` (ex.: `12`; sem ele, todo o histórico):
  - `summary` → `{averageKmPerLiter, lastKmPerLiter, averageCostPerKm}` (null quando não há ciclo). A média usa `soma dos km ÷ soma dos litros` dos ciclos; `averageCostPerKm = soma do custo ÷ soma dos km`; `last` vem do ciclo mais recente.
  - `consumption` → lista `{date, kmPerLiter, costPerKm, outOfRange}`; `outOfRange` é true só se o aviso estiver ligado e o `kmPerLiter` ficar abaixo do mínimo ou acima do máximo.
  - `price-per-liter` → `{date, pricePerLiter, fuelType}` de todos os registros, parciais incluídos.
  - `monthly-spend` → `{month: "AAAA-MM", total}` de todos os registros.
  - `fuel-comparison` → `{fuelType, averageCostPerKm, cycles}` só com ciclos de um único combustível.

- [ ] **Step 1: Write failing tests**: `StatsServiceTest`: `summaryOfSpecExample`, `emptyVehicleReturnsNullsAndEmptyLists` (Review Focus 2), `mixedFuelCycleCountsInSummaryButNotInComparison`, `outOfRangeFlaggedOnlyWhenAlertEnabled`, `monthsFilterKeepsOnlyRecentRecords`, `monthlySpendIncludesPartials`; `StatsIT.otherUsersVehicleReturns404`.
- [ ] **Step 2: Run `mvn -f backend test -Dtest='StatsServiceTest,StatsIT'`. Expected: FAIL.**
- [ ] **Step 3: Implement `StatsService` e `StatsController`** montando as respostas a partir dos ciclos e dos registros.
- [ ] **Step 4: Run. Expected: PASS.**
- [ ] **Step 5: Commit.**

### Task 8: Front-end base (login, cadastro, sessão)

**Files:**
- Create: `frontend/` (Vite React TS), `src/api/client.ts`, `src/auth/AuthContext.tsx`, `src/pages/LoginPage.tsx`, `src/pages/RegisterPage.tsx`, `src/components/ProtectedRoute.tsx`
- Test: `src/auth/AuthContext.test.tsx`, `src/pages/LoginPage.test.tsx`

**Interfaces:**
- Consumes: rotas `/api/auth/*` da Task 2.
- Produces: `apiFetch<T>(path: string, init?: RequestInit): Promise<T>` (adiciona o token, em erro 401 limpa a sessão e leva ao login; `VITE_API_URL` define a base); `useAuth(): { token: string | null; login(email, password): Promise<void>; register(name, email, password): Promise<void>; logout(): void }`; `<ProtectedRoute>` redireciona para `/login` sem token. Rotas: `/login`, `/register`, `/` (protegida).

- [ ] **Step 1: Write failing tests**: `AuthContext.test`: `loginStoresTokenInLocalStorage`, `logoutClearsToken`; `LoginPage.test`: `showsErrorOnWrongPassword`, `redirectsToHomeAfterLogin`.
- [ ] **Step 2: Run `npm --prefix frontend test -- --run`. Expected: FAIL.**
- [ ] **Step 3: Implement** o que está acima, sem estilo visual. Usar `react-router-dom`.
- [ ] **Step 4: Run. Expected: PASS.**
- [ ] **Step 5: Explicar React, estado, contexto e o que acontece em um login. Commit.**

### Task 9: Telas de carro, abastecimentos, configuração e gráficos

**Files:**
- Create: `src/pages/VehiclePage.tsx`, `src/pages/DashboardPage.tsx`, `src/pages/SettingsPage.tsx`, `src/components/RefuelingForm.tsx`, `src/components/RefuelingTable.tsx`, `src/charts/{ConsumptionChart,PricePerLiterChart,CostPerKmChart,MonthlySpendChart,FuelComparisonChart}.tsx`
- Test: `RefuelingForm.test.tsx`, `DashboardPage.test.tsx`, `SettingsPage.test.tsx`

**Interfaces:**
- Consumes: `apiFetch` e `useAuth` (Task 8); rotas das Tasks 3, 4, 6 e 7.
- Produces: o fluxo: sem carro cadastrado, `/` leva a `VehiclePage`; com carro, `DashboardPage` mostra resumo, os cinco gráficos (Recharts), seletor "todo o histórico / últimos 12 meses", tabela de abastecimentos com editar e excluir e botão "Novo abastecimento". Pontos com `outOfRange` aparecem destacados com texto "consumo fora da faixa". `SettingsPage` edita `alertEnabled`, mínimo e máximo. Mensagens de erro da API (400) aparecem no formulário. Tela sem dados mostra um texto explicando como começar, e não gráficos quebrados (Review Focus 2).

- [ ] **Step 1: Write failing tests**: `RefuelingForm.test.showsApiErrorForLitersAboveCapacity`, `RefuelingForm.test.submitsFullTankFlag`; `DashboardPage.test.showsEmptyStateWithoutCycles`, `DashboardPage.test.marksOutOfRangePoint`; `SettingsPage.test.savesNewRange`.
- [ ] **Step 2: Run `npm --prefix frontend test -- --run`. Expected: FAIL.**
- [ ] **Step 3: Implement** as páginas e componentes, sem estilo visual. Gráficos recebem os dados já prontos do endpoint, sem recalcular nada no front.
- [ ] **Step 4: Run. Expected: PASS.**
- [ ] **Step 5: Subir backend e front localmente, cadastrar usuário, carro e 3 abastecimentos e conferir o consumo na tela com o exemplo da spec (12 km/l).**
- [ ] **Step 6: Explicar como o front conversa com a API e como os gráficos recebem dados. Commit.**

### Task 10: Docker, integração contínua e publicação no Azure

**Files:**
- Create: `backend/Dockerfile`, `frontend/Dockerfile` (build + Nginx), `docker-compose.prod.yml`, `.github/workflows/ci.yml`, `scripts/backup.sh`, `docs/decisoes/0004-publicacao-azure.md`, `docs/publicacao.md`

**Interfaces:**
- Consumes: todo o app.
- Produces: `docker compose -f docker-compose.prod.yml up -d` sobe PostgreSQL, API e front-end (Nginx servindo o build e repassando `/api` para a API) numa única máquina; segredos (`JWT_SECRET`, `POSTGRES_PASSWORD`, `CORS_ORIGIN`) vêm de um `.env` fora do git. O workflow `ci.yml` roda testes do backend e do front a cada push. `scripts/backup.sh` roda `pg_dump` e mantém os 7 últimos arquivos.

- [ ] **Step 1: Escrever os Dockerfiles e o compose de produção. Verificar localmente: `docker compose -f docker-compose.prod.yml up -d --build` e `curl http://localhost/api/health` retorna `{"status":"ok"}`.**
- [ ] **Step 2: Escrever `ci.yml` e confirmar que o workflow passa no GitHub.**
- [ ] **Step 3: Conferir em education.github.com/pack o crédito atual do Azure e registrar no `0004-publicacao-azure.md` a escolha (uma VM com Compose) e as alternativas. Se o crédito não estiver disponível, parar e consultar o dono.**
- [ ] **Step 4: Criar a VM no Azure com o dono acompanhando cada passo, instalar Docker, subir o compose, abrir só as portas 80 e 22, agendar `backup.sh` no cron.**
- [ ] **Step 5: Verificar na URL pública: cadastro, login, carro, abastecimento e gráfico funcionando. Documentar tudo em `docs/publicacao.md`.**
- [ ] **Step 6: Explicar ao dono o que é imagem, container, compose e proxy reverso. Commit.**

---

## Self-Review

- **Cobertura da spec:** login e usuário (T2), carro (T3), aviso configurável (T4, T7, T9), regra de consumo e exemplo de 12 km/l (T5), validações de litros e km (T6), cinco gráficos, resumo e filtro de 12 meses (T7, T9), ciclos de combustível misto fora da comparação (T7), publicação, backup e portabilidade (T10), didática e `docs/decisoes` (todas as tarefas), interface sem visual próprio (T8, T9). Sem lacunas.
- **Consistência de tipos:** `RefuelingData`, `Cycle`, `FuelType`, `VehicleService.getOwned`, `SettingsService.forUser` e `CurrentUser.id` têm a mesma assinatura onde são produzidos e consumidos.
- **Proporção:** o plano descreve decisões, assinaturas e testes, sem corpos de função.
