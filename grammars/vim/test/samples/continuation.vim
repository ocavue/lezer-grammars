let s:list = [
      \ 'one',
      \ 'two',
      "\ a comment inside the continued lines
      \ 'three',
      \ ]
call extend(s:list,
      \ ['four'])
let s:message = 'long '
      \ . 'text '
      \ .. 'here'
let lines =<< trim END
  first line
    second line
END
let text =<< EOS
raw $text {here}
EOS
python3 << EOF
import vim
print(vim.eval('1'))
EOF
lua << trim LUA
  print('hello')
LUA
echo 'after'
