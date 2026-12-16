name=value
empty=
spaced= echo hi
path="$HOME/bin:$PATH"
count+=1
x=$(date) y=`whoami` z=$((1 + 2))
arr[0]=first
arr[$i+1]=next
map[key]+=more
declare -i number=42
declare -A assoc=([one]=1 [two]=2)
local a b=2
export PATH="$PATH:/usr/local/bin" EDITOR
readonly CONST=1
typeset -r other=2
echo a=b
