if [ -f file ]; then
  echo file
elif [[ -d dir ]]; then
  echo dir
else
  echo none
fi
if true; then :; fi
while true; do
  break
done
until false; do continue; done
for i in 1 2 3; do echo $i; done
for f in *.sh
do
  echo "$f"
done
for arg; do echo "$arg"; done
for ((i = 0; i < 10; i++)); do echo $i; done
select opt in a b c; do echo $opt; break; done
( cd /tmp && ls )
{ echo group; }
true && { echo yes; } || { echo no; }
if ! grep -q x file; then echo missing; fi
while IFS= read -r line; do
  echo "$line"
done < <(ls)
