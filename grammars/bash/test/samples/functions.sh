greet() {
  local name=$1
  echo "Hello, $name"
}
function cleanup {
  rm -f "$tmp"
}
function setup() {
  return 0
}
run()
{
  "$@"
}
sub() ( cd /tmp; ls )
check() [[ -n $1 ]]
math() (( $1 > 0 ))
log() { echo "$*" >&2; } 2>/dev/null
greet world
trap cleanup EXIT
