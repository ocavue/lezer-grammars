arr=(one two three)
arr+=(four "five six")
nums=(
  1  # first
  2
  3
)
echo "${arr[@]}" "${arr[*]}" "${#arr[@]}" "${arr[-1]}"
echo "${!arr[@]}" "${arr[@]:1:2}"
unset 'arr[1]'
declare -a list=()
files=(*.txt "$dir"/*)
for item in "${arr[@]}"; do echo "$item"; done
