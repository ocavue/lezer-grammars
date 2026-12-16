set files (ls)
set first (ls)[1]
echo (echo (echo nested))
echo $(date) "$(whoami)"
echo prefix(echo middle)suffix
set lines (
    cat file.txt |
        string trim
)
echo (begin; echo a; end)
