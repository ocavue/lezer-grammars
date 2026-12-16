echo out > file
echo append >> file
cat < input
cmd 2> errors
cmd 2>&1
cmd &> all
cmd &>> all
cmd >&2
exec 3<> socket
exec 3>&-
cmd >| clobber
cat <<< "here string $x"
cmd <input >output 2>/dev/null
{ echo a; echo b; } > both
while read -r line; do echo "$line"; done < file
diff <(sort a) <(sort b)
tee >(gzip > out.gz) < input
