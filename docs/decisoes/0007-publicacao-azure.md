# 0007. Publicação: uma VM com Docker Compose (proposta)

Status: **proposta; publicação adiada (5 dez 2026): o dono não conseguiu ativar o crédito do Azure for
Students (erro de ativação), então nenhuma VM foi criada.** A escolha técnica (uma VM com Docker
Compose) continua válida em qualquer provedor; só falta um provedor com crédito ou custo aceito pelo dono.

## Contexto

O app precisa ficar acessível pela internet para uso pessoal. O dono tem o GitHub Student Pack,
que costuma incluir crédito no Azure, mas **o valor, a validade e as regras do crédito atual
ainda não foram verificados** (o plano manda conferir em education.github.com/pack antes de
decidir). Nenhum número de custo foi assumido neste documento.

Restrições do projeto: tudo em Docker para não depender de um provedor; URL padrão do provedor
(sem domínio próprio); poucos usuários; o dono quer entender cada peça.

Nota de numeração: o plano chamava este arquivo de 0004, mas esse número já é a decisão da porta
5433; depois ele virou 0006, mas esse número também ficou com a decisão da identidade visual
(`0006-identidade-visual-logo.md`, do dono); por isso este é o 0007.

## BLOQUEIO antes de publicar: HTTPS

**Não publicar enquanto o site só responder em HTTP.** O `frontend/nginx.conf` escuta só a porta 80,
então senha e token de acesso trafegam em texto puro pela internet; qualquer pessoa no caminho
(Wi-Fi público, provedor, roteador comprometido) pode ler e roubar a conta.

Status: **pendente, nada disso foi implementado ou executado.** Solução proposta: obter um nome
DNS gratuito do próprio provedor da VM (certificado de Let's Encrypt exige um nome, não serve para
IP puro) e colocar **Caddy** (certificado automático) ou **certbot/Let's Encrypt** na frente do
Nginx; abrir também a porta **443** e redirecionar a 80 para ela; trocar `CORS_ORIGIN` para
`https://...`; fazer o Nginx ler o IP real do cliente (o limite de taxa de `/api/auth/` usa
`$remote_addr`); depois, ligar HSTS. Passo a passo resumido em `docs/publicacao.md`.

## Escolha (proposta)

**Uma máquina virtual (VM) Linux pequena na Azure rodando o `docker-compose.prod.yml`** (PostgreSQL,
API e Nginx), com firewall liberando só as portas 80 (site) e 22 (administração), e backup diário
via `scripts/backup.sh` no cron.

Por quê: é exatamente o que já foi testado localmente (o mesmo compose), tem poucas peças para o
dono aprender e explicar, e é portável: trocar de provedor é copiar o projeto para outra máquina
com Docker.

## Alternativas

- **Azure Container Apps**: roda containers sem gerenciar a máquina e escala sozinho. Mais
  "mágico" e mais peças (ambiente, ingress, registro de imagens, banco separado); o custo
  depende do uso e precisa ser confirmado. Menos portátil e mais difícil de explicar em
  entrevista do que "uma máquina com Docker".
- **Azure App Service**: hospedagem de aplicações web gerenciada. Simples para a API, mas o
  front estático, o banco e o proxy precisam de arranjos separados; amarra o projeto à Azure.
  Custo precisa ser confirmado.
- **Azure Database for PostgreSQL (gerenciado)**: backup, atualização e alta disponibilidade
  feitos pelo provedor, o que é uma vantagem real. Em compensação, costuma ser a parte mais cara
  para um app pequeno e pode consumir o crédito rápido; precisa de confirmação de custo.
  Pode ser adotado depois, trocando só o `DB_URL`.
- **Oracle Cloud ou outro provedor com camada gratuita**: pode custar zero de forma contínua,
  mas as regras de camada gratuita e a disponibilidade de máquinas mudam e podem exigir
  cartão e cadastro próprios. Não verificado. O compose funcionaria igual lá.

## Consequências

- A VM é responsabilidade do dono: atualizar o sistema, manter o Docker e conferir os backups
  (o Compose não faz isso sozinho). Em troca, o aprendizado é maior.
- O banco fica na mesma máquina: se a VM for perdida sem backup externo, os dados vão junto.
  O `backup.sh` guarda cópias na própria VM; copiar para fora dela é um próximo passo sugerido.
- O site sairá em HTTP na URL/IP padrão ATÉ o HTTPS ser feito. É um bloqueio para publicar, não
  uma opção: veja a seção "BLOQUEIO antes de publicar: HTTPS" acima.
- Proteções já incluídas: a API em perfil `prod` recusa subir com `JWT_SECRET`/senha do banco
  fracos ou de exemplo (`ProductionSecretsValidator`), e o Nginx limita `/api/auth/` a 5 req/s
  por IP (burst 10, resposta 429).
- **Antes de criar qualquer recurso, o dono precisa confirmar o crédito vigente e o custo da
  VM escolhida. Se o crédito não estiver disponível, esta decisão deve ser revista.**
