case "$1" in
  start)
    echo starting
    ;;
  stop|halt)
    echo stopping
    ;;
  -h|--help) usage ;;
  (restart) stop; start ;;
  *.txt | *.md) echo document ;&
  [0-9]*) echo number ;;&
  "quoted pattern") ;;
  $var) echo variable ;;
  @(a|b)) echo extglob ;;
  *)
    echo "unknown: $1"
esac
case $x in a) echo a;; esac
case $x in
esac
case $x in esac
