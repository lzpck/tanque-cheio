#!/usr/bin/env bash
# Backup do banco de produção: pg_dump dentro do container, compactado, guardando os 7 últimos.
#   scripts/backup.sh           faz o backup
#   scripts/backup.sh --check   não faz backup; sai com erro se o último arquivo tiver mais de 26 h
# Agende no cron (ex.: todo dia às 3h):  0 3 * * * /caminho/do/projeto/scripts/backup.sh
#
# set -e: para no primeiro erro; -u: erro se usar variável inexistente;
# -o pipefail: um erro no meio de um "a | b" também derruba o script (sem isso, um pg_dump
# que falhou passaria despercebido porque o gzip, no fim do pipe, "deu certo").
set -euo pipefail

# umask 077: tudo o que o script criar fica só para o dono (pastas 700, arquivos 600).
# O dump contém e-mails e hashes de senha dos usuários; outros usuários da máquina não devem lê-lo.
umask 077

# Caminhos relativos a ESTE script, não ao diretório de onde ele é chamado (o cron roda em "/").
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="$ROOT/backups"
LOG="$BACKUP_DIR/backup.log"
KEEP=7
MAX_AGE_HOURS=26
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"   # mkdir -p não muda a permissão de uma pasta que já existia

log() { echo "$(date '+%Y-%m-%d %H:%M:%S') $*" >> "$LOG"; }

# --- Modo --check: o backup mais recente é recente o bastante? -------------------------
if [ "${1:-}" = "--check" ]; then
  latest="$(ls -1 "$BACKUP_DIR"/tanquecheio-*.sql.gz 2>/dev/null | sort -r | head -n 1 || true)"
  if [ -z "$latest" ]; then
    echo "ERRO: nenhum backup encontrado em $BACKUP_DIR" >&2
    exit 1
  fi
  age_h=$(( ($(date +%s) - $(stat -c %Y "$latest")) / 3600 ))
  if [ "$age_h" -gt "$MAX_AGE_HOURS" ]; then
    echo "ERRO: o backup mais recente tem ${age_h} h (limite ${MAX_AGE_HOURS} h): $latest" >&2
    exit 1
  fi
  echo "OK: backup mais recente tem ${age_h} h: $latest"
  exit 0
fi

# COMPOSE_PROJECT e ENV_FILE (opcionais) apontam para outro projeto/arquivo de variáveis (usado nos testes);
# sem eles vale o padrão: o .env da raiz, lido automaticamente pelo compose.
COMPOSE=(docker compose -f "$ROOT/docker-compose.prod.yml" ${COMPOSE_PROJECT:+-p "$COMPOSE_PROJECT"} ${ENV_FILE:+--env-file "$ENV_FILE"})

FILE="$BACKUP_DIR/tanquecheio-$(date +%Y%m%d-%H%M%S).sql.gz"
TMP="$FILE.partial"
REASON="falha no pg_dump ou no gzip (container parado? veja a saída de erro)"

# Ao sair, por qualquer motivo, registra OK ou ERRO em backups/backup.log e limpa o temporário.
on_exit() {
  status=$?
  rm -f "$TMP"
  if [ "$status" -eq 0 ]; then
    log "OK $FILE"
  else
    log "ERRO (código $status): $REASON"
  fi
}
trap on_exit EXIT

# A senha não é necessária: dentro do container o pg_dump conecta pelo socket local como o
# próprio usuário do banco. Assim nenhuma credencial é lida nem impressa por este script.
# -T: sem terminal (necessário no cron). O dump vai para um arquivo temporário e só vira
# o definitivo depois de validado.
"${COMPOSE[@]}" exec -T postgres pg_dump -U tanquecheio -d tanquecheio | gzip > "$TMP"

# Validação. Garantimos: (1) o .gz está íntegro (gzip -t) e (2) a linha que o pg_dump só escreve
# quando conclui com sucesso aparece nas ÚLTIMAS 20 LINHAS do texto descompactado (o pg_dump
# recente ainda escreve algumas linhas depois dela). Isso pega dump vazio e dump cortado no meio.
# NÃO garantimos que o conteúdo seja restaurável; isso só um teste de restauração prova.
# Detalhe: o "tail" lê o arquivo inteiro e guardamos o resultado numa variável; testar com
# "gzip | grep -q" no pipeline poderia dar SIGPIPE (grep -q sai no 1º match) e, com pipefail,
# descartar um backup válido.
REASON="dump vazio, truncado ou corrompido (sem a linha final do pg_dump)"
gzip -t "$TMP"
DUMP_TAIL="$(gzip -dc "$TMP" | tail -n 20)"
if ! grep -q "PostgreSQL database dump complete" <<<"$DUMP_TAIL"; then
  echo "ERRO: $REASON; backup descartado." >&2
  exit 1
fi

mv "$TMP" "$FILE"
echo "Backup criado: $FILE ($(du -h "$FILE" | cut -f1))"

# Rotação: lista do mais novo para o mais antigo e apaga do 8º em diante.
# (o nome tem data e hora, então a ordem alfabética é a ordem cronológica)
REASON="falha na rotação dos backups antigos (o backup novo foi criado)"
ls -1 "$BACKUP_DIR"/tanquecheio-*.sql.gz | sort -r | tail -n +$((KEEP + 1)) | while read -r old; do
  rm -f "$old"
  echo "Backup antigo removido: $old"
done
