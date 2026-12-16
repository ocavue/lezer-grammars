set nocompatible
set number relativenumber
set tabstop=4 shiftwidth=4 expandtab " indentation
set listchars=tab:>\ ,trail:-,nbsp:+
set rtp+=~/.vim/bundle/vundle
set formatoptions-=t
set shortmess^=c
set backspace=indent,eol,start
set statusline=%<%f\ %h%m%r%=%-14.(%l,%c%V%)\ %P
set cpo&vim
set wrap! invlist
set tw?
setlocal spell spelllang=en_us
setglobal fileencoding=utf-8
set t_Co=256 | set background=dark
let &l:commentstring = '" %s'
if &compatible
  set nocompatible
endif
