nnoremap x :echo 1<Bar>echo 2<CR> | echo 3
map <buffer> a b|c
nnoremap y :echo 1\|echo 2<CR>
command -bar -nargs=0 Two echo 1 | echo 2
command -nargs=0 One echo 1 | echo 2
let l:Cb = {err, ... -> 1}
silent 5verbose call F()
let x = get(g: , 'x')
let {l:scope}:{l:name} = get({l:scope}:, l:name, 0)
silent function /^Test_
edit =fixture=.txt
unlet! g:x s:y
augroup MyGroup
augroup END
