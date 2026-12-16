#!/usr/bin/env bash
# Back up a directory and keep the newest archives.
set -euo pipefail

readonly KEEP=5
dest="${BACKUP_DIR:-$HOME/backups}"
declare -a skipped=()

log() {
  local level=$1; shift
  printf '[%s] %s\n' "$level" "$*" >&2
}

backup() {
  local src=$1 name stamp
  name=$(basename "$src")
  stamp=$(date +%Y%m%d-%H%M%S)
  tar -czf "$dest/${name}-${stamp}.tar.gz" -C "$src" . 2>/dev/null
  log INFO "saved ${name} at $stamp"
}

mkdir -p "$dest"

for dir in "$@"; do
  if [[ ! -d $dir ]]; then
    skipped+=("$dir")
    continue
  fi
  case "$dir" in
    /tmp/*) log WARN 'temporary path' ;;
    *) backup "$dir" ;;
  esac
done

ls -1t "$dest" | tail -n +$((KEEP + 1)) | while read -r old; do
  rm -f -- "$dest/$old"
done

cat <<EOT > "$dest/report.txt"
Skipped ${#skipped[@]} paths:
${skipped[*]:-none}
EOT
