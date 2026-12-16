echo $1 $@ $* $# $? $$ $! $- $0 $_
echo ${var} ${var:-default} ${var:=value} ${var:+alt} ${var:?error message}
echo ${#var} ${!ref} ${!prefix*} ${!arr[@]}
echo ${var#prefix} ${var##*/} ${var%suffix} ${var%%.*}
echo ${var/old/new} ${var//old/new} ${var/#start/x} ${var/%end/y}
echo ${var^} ${var^^} ${var,} ${var,,} ${var@Q}
echo ${var:2} ${var:1:3} ${arr[2]} ${arr[$i]} ${#arr[@]}
echo ${var:-"quoted default"} ${var:-$other} ${var:-${nested:-x}}
echo "${HOME}/bin" "${PATH//:/ }"
echo $ "$" cost$ a$
