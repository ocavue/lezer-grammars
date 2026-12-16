echo out > file.txt
echo more >> file.txt
echo noclobber >? file.txt
cat < input.txt
echo error 2> errors.log
echo both &> all.log
echo append &>> all.log
echo to stderr >&2
command 2>&1 | less
command 2>/dev/null
echo close 3>&-
echo stderr 2>| grep x
echo all &| tee log
make |& tee build.log
echo a | tr a b | cat
echo a |
    cat
echo a &&
    echo b ||
    echo c
sleep 10 &
echo a \
    # a comment line keeps the continuation
    | cat
