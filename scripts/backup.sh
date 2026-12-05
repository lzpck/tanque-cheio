#!/usr/bin/env bash
# Backup do banco de produção: pg_dump dentro do container, compactado, guardando os 7 últimos.
# Agende no cron (ex.: todo dia às 3h):  0 3 * * * /caminho/do/projeto/scripts/backup.sh
#
# set -e: para no primeiro erro; -u: erro se usar variável inexistente;
# -o pipefail: um erro no meio de um "a | b" também derruba o script (sem isso, um pg_dump
# que falhou passaria despercebido porque o gzip, no fim do pipe, "deu certo").
set -euo pipefail

# Caminhos relativos a ESTE script, não ao diretório de onde ele é chamado (o cron roda em "/").
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="$ROOT/backups"
KEEP=7
# COMPOSE_PROJECT e ENV_FILE (opcionais) apontam para outro projeto/arquivo de variáveis (usado nos testes);
# sem eles vale o padrão: o .env da raiz, lido automaticamente pelo compose.
COMPOSE=(docker compose -f "$ROOT/docker-compose.prod.yml" ${COMPOSE_PROJECT:+-p "$COMPOSE_PROJECT"} ${ENV_FILE:+--env-file "$ENV_FILE"})

mkdir -p "$BACKUP_DIR"
FILE="$BACKUP_DIR/tanquecheio-$(date +%Y%m%d-%H%M%S).sql.gz"

# A senha não é necessária: dentro do container o pg_dump conecta pelo socket local como o
# próprio usuário do banco. Assim nenhuma credencial é lida nem impressa por este script.
# -T: sem terminal (necessário no cron).
# O dump vai primeiro para um arquivo temporário e só vira o definitivo se estiver íntegro.
TMP="$FILE.partial"
trap 'rm -f "$TMP"' EXIT
"${COMPOSE[@]}" exec -T postgres pg_dump -U tanquecheio -d tanquecheio | gzip > "$TMP"

# Um .gz de dump vazio ainda tem ~20 bytes; conferimos o conteúdo descompactado.
if [ "$(gzip -dc "$TMP" | wc -c)" -lt 100 ]; then
  echo "ERRO: o dump veio vazio; backup descartado." >&2
  exit 1
fi
mv "$TMP" "$FILE"
trap - EXIT
echo "Backup criado: $FILE ($(du -h "$FILE" | cut -f1))"

# Rotação: lista do mais novo para o mais antigo e apaga do 8º em diante.
# (o nome tem data e hora, então a ordem alfabética é a ordem cronológica)
ls -1 "$BACKUP_DIR"/tanquecheio-*.sql.gz | sort -r | tail -n +$((KEEP + 1)) | while read -r old; do
  rm -f "$old"
  echo "Backup antigo removido: $old"
done
