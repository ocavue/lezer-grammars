echo 'single $not expanded'
echo "double $expanded ${braced} \$escaped \"quote\" \\ \`"
echo $'ansi\tstring\n' $"translated $x"
echo "multi
line" 'also
multi'
echo a"b"'c'$d"$(e)"f
echo "it's" 'say "hi"'
echo ""''
echo "a\qb" "back\
slash"
