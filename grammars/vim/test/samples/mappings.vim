let mapleader = ','
nnoremap <silent> <leader>f :call F()<CR>
inoremap <expr> <Tab> pumvisible() ? "\<C-n>" : "\<Tab>"
vnoremap <buffer> <C-]> y:echo @"<CR>
nmap <Plug>(my-plug) :<C-u>echo 'plug'\|echo 'bar'<CR>
xnoremap < <gv
onoremap <nowait> il :<C-U>normal! ^vg_<CR>
cnoreabbrev W w
iabbrev teh the
map! <F2> <Esc>:w<CR>
nunmap <leader>f
command! -nargs=* -complete=file -bang Grep call s:Grep(<q-args>, <bang>0)
command -range=% Strip <line1>,<line2>s/\s\+$//e
autocmd BufWritePre *.py,*.js %s/\s\+$//e
autocmd! FileType vim setlocal keywordprg=:help
au BufNewFile,BufRead *.vim ++once echo 'opened'
augroup MyGroup
  autocmd!
  autocmd MyGroup CursorHold <buffer> call s:Update()
augroup END
highlight Normal ctermfg=252 guibg=#1c1c1c
hi! link Comment SpecialKey
hi clear
syntax match vimTodo /TODO\|FIXME/ contained
syn region myString start=+"+ skip=+\\"+ end=+"+
