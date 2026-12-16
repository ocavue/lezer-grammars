echo 'single $quoted (text)'
echo 'it\'s a \\ backslash'
echo "double $HOME"
echo "escapes \" \$ \\ and \n stays"
echo "nested $(date +%s) substitution"
echo "index $argv[1] and $PATH[-1]"
echo unquoted\ space \x41 \u00e9 \n \t \$literal \e
echo 'multi
line'
echo "multi
line $USER"
echo pre"mid"post'raw'end
echo a\
    b
