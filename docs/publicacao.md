# Roteiro de publicação (runbook)

Como colocar o Tanque Cheio no ar numa máquina com Docker. Os passos de Docker abaixo foram
testados localmente; a parte da Azure **não foi executada** (veja a última seção).

## BLOQUEIO antes de publicar: HTTPS

**Não publique este app na internet só com HTTP.** Hoje o Nginx escuta apenas a porta 80
(`frontend/nginx.conf`: `listen 80`), sem criptografia. Em HTTP, a **senha** (no login e no
cadastro) e o **token de acesso** (em todas as chamadas) viajam em texto puro: quem estiver no
mesmo Wi-Fi, ou em qualquer ponto do caminho, consegue ler e roubar a conta. Os cuidados de
segurança do resto do app (BCrypt, JWT, limite de tentativas) não protegem o que passa em claro.

Status: **NÃO implementado.** Nenhum dos passos abaixo foi executado; são a solução proposta.

Solução proposta:

1. Usar um nome DNS gratuito fornecido pelo próprio provedor da VM (por exemplo, o nome
   `algo.regiao.cloudapp.azure.com` que a Azure permite configurar no IP público). Certificados
   de Let's Encrypt só são emitidos para nomes, não para IP puro.
2. Colocar na frente do Nginx um proxy que cuide do certificado sozinho: **Caddy** (obtém e
   renova o certificado automaticamente, com configuração mínima) **ou** `certbot` com
   Let's Encrypt (mais manual, mas bastante documentado).
3. **Abrir também a porta 443** no firewall (grupo de segurança da VM e `ufw`) e redirecionar a
   80 para a 443.
4. Ajustar `CORS_ORIGIN` para `https://...` e, no `nginx.conf`, ler o IP real do cliente (hoje o
   limite de taxa usa `$remote_addr`, que passaria a ser o IP do proxy da frente).
5. Depois de funcionar, acrescentar o cabeçalho `Strict-Transport-Security` (HSTS).

Detalhes e consequências estão em `docs/decisoes/0007-publicacao-azure.md`.

## Pré-requisitos

- Uma máquina Linux com Docker e o plugin Docker Compose instalados (`docker compose version`).
- O projeto nessa máquina (`git clone` do repositório).
- `openssl` para gerar segredos.

## 1. Gerar o `.env`

Na raiz do projeto:

```bash
cp .env.example .env
openssl rand -base64 48    # copie o resultado para JWT_SECRET
openssl rand -base64 24    # copie o resultado para POSTGRES_PASSWORD
```

Edite `.env` e preencha também `CORS_ORIGIN` com o endereço do site, como o navegador o acessa
(ex.: `http://IP-DA-MAQUINA`; veja o bloqueio de HTTPS acima). O `.env` nunca vai para o Git.
Se faltar alguma variável, o compose se recusa a subir e diz qual falta.

**Trava de segurança:** o compose liga o perfil `prod` do Spring (`SPRING_PROFILES_ACTIVE=prod`).
Nele a API confere, ao iniciar, se `JWT_SECRET` e a senha do banco são valores seguros, e **se
recusa a subir** se encontrar: valor vazio, o padrão de desenvolvimento do `application.yml`,
qualquer valor que comece com "troque" (maiúsculas ou minúsculas; é o caso dos placeholders do
`.env.example`) ou `JWT_SECRET` com menos de 32 bytes. Se você esquecer de trocar uma linha do
`.env`, o container `tanquecheio-prod-api` encerra com uma mensagem em português dizendo qual
variável corrigir (veja com `docker compose -f docker-compose.prod.yml logs api`). Isso existe
porque o repositório é público: um segredo de exemplo seria conhecido por todos.

## 2. Subir

```bash
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml ps        # os três devem ficar "healthy"/"Up"
curl http://localhost/api/health                    # {"status":"ok"}
```

Se a porta 80 estiver ocupada, defina `WEB_PORT=8088` (por exemplo) no `.env`.

## 3. Firewall

Deixe abertas apenas a **80** (site) e a **22** (SSH). Quando o HTTPS for implementado
(bloqueio no topo deste documento), abra também a **443**. O banco e a API não publicam portas no
host; só o Nginx é alcançável de fora. Na Azure isso é feito no grupo de segurança de rede da VM;
numa máquina Ubuntu comum, com `ufw`:

```bash
sudo ufw allow 22/tcp && sudo ufw allow 80/tcp && sudo ufw enable
```

## 4. Backup diário (cron)

```bash
chmod +x scripts/backup.sh
mkdir -p backups && chmod 700 backups
crontab -e
# adicione as linhas (ajuste o caminho e o e-mail):
MAILTO=voce@exemplo.com
0 3 * * * /home/USUARIO/tanque-cheio/scripts/backup.sh >> /home/USUARIO/tanque-cheio/backups/cron.log 2>&1
30 9 * * * /home/USUARIO/tanque-cheio/scripts/backup.sh --check > /dev/null
```

Os arquivos ficam em `backups/tanquecheio-AAAAMMDD-HHMMSS.sql.gz`; só os 7 mais recentes são
mantidos. Rode o script uma vez na mão para conferir. Copie os backups também para fora da
máquina de vez em quando.

**Segurança:** o script usa `umask 077`: a pasta `backups/` fica com permissão 700 e os arquivos
com 600 (só o seu usuário lê). O dump contém e-mails e hashes de senha. Confira com `ls -ld backups; ls -l backups`.

**Como saber se o backup está funcionando** (o cron não avisa sozinho quando algo falha):

- `backups/backup.log` recebe uma linha por execução com data/hora e `OK` ou `ERRO` com o motivo
  (container parado, dump vazio ou truncado, etc.). Veja com `tail backups/backup.log`.
- `backups/cron.log` guarda a saída de erro bruta do cron.
- `ls -lt backups | head` mostra a data do último arquivo.
- `scripts/backup.sh --check` não faz backup: sai com código diferente de zero (e escreve o motivo
  em stderr) se o arquivo mais recente tiver mais de 26 horas ou se não houver nenhum. Rode na
  mão de vez em quando ou pelo cron. Para receber só as falhas, use a segunda linha do cron
  como `... --check > /dev/null`: o aviso de erro vai para stderr e o cron o envia ao `MAILTO`,
  desde que a máquina tenha um serviço de e-mail local configurado (não incluído aqui).
  Sem e-mail, o `--check` na mão é a alternativa simples.

**Limite de tentativas:** o Nginx limita `/api/auth/` (login e cadastro) a 5 requisições por
segundo por IP, com uma rajada de até 10; acima disso responde 429 ("Muitas tentativas"). Isso
complementa o freio por e-mail da API (que tem um furo conhecido com requisições simultâneas).
O limite usa o IP que chega ao Nginx; se um dia houver outro proxy na frente, o `nginx.conf`
precisa ler o IP real.

## 5. Atualizar a versão

```bash
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

Os dados ficam no volume `tanquecheio-prod-pgdata` e sobrevivem. Novas migrations do banco
rodam sozinhas quando a API inicia. Faça um backup antes (`scripts/backup.sh`).

## 6. Restaurar um backup

Atenção: isto substitui os dados atuais.

```bash
docker compose -f docker-compose.prod.yml stop api web
docker compose -f docker-compose.prod.yml exec -T postgres \
  psql -U tanquecheio -d postgres -c "DROP DATABASE tanquecheio;" -c "CREATE DATABASE tanquecheio;"
gzip -dc backups/ARQUIVO.sql.gz | docker compose -f docker-compose.prod.yml exec -T postgres \
  psql -U tanquecheio -d tanquecheio
docker compose -f docker-compose.prod.yml start api web
```

## 7. Ver logs

```bash
docker compose -f docker-compose.prod.yml logs -f api      # ou postgres, web
docker compose -f docker-compose.prod.yml logs --tail=100
```

## Passos na Azure (a executar com o dono) — NÃO EXECUTADA

> Em 5 dez 2026 a publicação foi adiada: o crédito do Azure for Students não pôde ser ativado. Os passos
> abaixo servem para qualquer VM Linux com Docker (troque só a parte de criar a VM e abrir as portas).

Nada desta seção foi feito. A escolha está em `docs/decisoes/0007-publicacao-azure.md` e **depende
de o dono confirmar o crédito atual e o custo** antes de criar qualquer recurso.

1. Confirmar em education.github.com/pack o crédito do Azure vigente e as regras dele.
2. Criar um grupo de recursos e uma VM Linux pequena (Ubuntu LTS), com acesso por chave SSH.
3. Na rede da VM, liberar só as portas 80 e 22 (idealmente a 22 restrita ao IP do dono).
4. Entrar por SSH, instalar Docker e o plugin Compose, clonar o projeto.
5. Gerar o `.env` (passo 1), com `CORS_ORIGIN` igual ao endereço público da VM.
6. Subir o compose (passo 2) e agendar o backup no cron (passo 4).
7. Verificar na URL pública: cadastro, login, carro, abastecimento e gráficos.
8. Registrar o resultado real aqui e atualizar o status da decisão 0007.
