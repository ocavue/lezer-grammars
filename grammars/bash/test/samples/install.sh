#!/usr/bin/env bash
# Install the tool into a prefix.
set -euo pipefail

readonly VERSION="1.4.2"
PREFIX="${PREFIX:-/usr/local}"
VERBOSE=0
declare -a PACKAGES=(curl tar gzip)

log() {
  if (( VERBOSE )); then
    printf '[%s] %s\n' "$(date +%H:%M:%S)" "$*" >&2
  fi
}

die() {
  echo "error: $*" >&2
  exit 1
}

usage() {
  cat <<EOF
Usage: ${0##*/} [-v] [-p prefix]

Installs version $VERSION into $PREFIX.
EOF
}

while getopts ":vp:h" opt; do
  case $opt in
    v) VERBOSE=1 ;;
    p) PREFIX=$OPTARG ;;
    h) usage; exit 0 ;;
    \?) die "unknown option -$OPTARG" ;;
  esac
done
shift $((OPTIND - 1))

for pkg in "${PACKAGES[@]}"; do
  command -v "$pkg" >/dev/null 2>&1 || die "missing $pkg"
done

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

url="https://example.com/tool-${VERSION}-$(uname -s | tr '[:upper:]' '[:lower:]').tar.gz"
log "downloading $url"
curl -fsSL "$url" | tar -xz -C "$tmp"

if [[ ! -x $tmp/tool ]]; then
  die "archive has no binary"
elif [[ -w $PREFIX/bin ]]; then
  install -m 0755 "$tmp/tool" "$PREFIX/bin/tool"
else
  sudo install -m 0755 "$tmp/tool" "$PREFIX/bin/tool"
fi

count=0
while IFS= read -r line; do
  [[ -z $line || $line == \#* ]] && continue
  count=$((count + 1))
done < "$tmp/README"

log "installed ($count lines of notes)"
