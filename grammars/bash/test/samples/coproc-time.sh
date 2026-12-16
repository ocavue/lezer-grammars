coproc NAME { cat; }
coproc { cat; }
coproc cat file
time -p sleep 1
exec {fd}>file
exec {fd}>&-
if\
  true; then :; fi
while\
  true; do :; done
