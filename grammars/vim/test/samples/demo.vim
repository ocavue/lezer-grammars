" Toggle the quickfix window and highlight trailing spaces.
if exists('g:loaded_tidy') || &compatible
  finish
endif
let g:loaded_tidy = 1

let s:defaults = #{width: 10, height: 0.5}
let s:enabled = get(g:, 'tidy_enabled', v:true)

function! s:Toggle(...) abort
  let l:height = a:0 > 0 ? a:1 : s:defaults.height
  for winnr in range(1, winnr('$'))
    if getwinvar(winnr, '&buftype') ==# 'quickfix'
      cclose
      return
    endif
  endfor
  execute 'botright copen' float2nr(&lines * l:height)
endfunction

function! s:Strip() range
  let l:view = winsaveview()
  silent! execute a:firstline .. ',' .. a:lastline .. 's/\s\+$//e'
  call winrestview(l:view)
  echomsg printf('%d lines', a:lastline - a:firstline + 1)
endfunction

let s:names = map(['one', 'two'], {_, v -> toupper(v)})
      \ ->filter({_, v -> v =~? '^t'})

set nowrap tabstop=4 listchars=tab:>\ ,trail:- " show tabs
setlocal formatoptions-=t

nnoremap <silent> <leader>q :call <SID>Toggle()<CR>
command! -range=% TidyStrip <line1>,<line2>call s:Strip()

augroup tidy
  autocmd!
  autocmd FileType vim,lua setlocal shiftwidth=2 | let b:tidy = 1
  autocmd BufWritePre *.vim if s:enabled | %call s:Strip() | endif
augroup END

highlight link TidyTrailing Error
