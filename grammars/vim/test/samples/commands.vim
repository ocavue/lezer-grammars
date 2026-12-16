" Abbreviated and full command names
fu! s:Short() abort
endf
function! s:Long() abort
endfunction
exe 'echo 1'
execute "normal! gg"
echom 'message'
echoerr 'failure'
echon 'no newline'
norm! dd
normal! 3jzz
cal s:Short()
:call s:Long()
:%s/foo/bar/ge
1,$d
'<,'>normal! >>
.,+3yank a
silent! unlet g:x
keepjumps normal! G
source ~/.vim/local.vim
runtime! plugin/*.vim
filetype plugin indent on
syntax enable
colorscheme desert
packadd! matchit
try | call s:Long() | catch /^Vim\%((\a\+)\)\=:E/ | finally | endtry
if 1 | echo 'one' | endif
!ls -la
Plug 'tpope/vim-fugitive', { 'on': 'Git' }
