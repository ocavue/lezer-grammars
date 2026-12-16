echo hello world
ls -la --color=auto ~/projects
set -gx PATH /usr/local/bin $PATH
set -e fish_user_paths[1]
set -U fish_color_command blue
FOO=1 BAR=two env
command ls -l
command -v git
builtin echo builtin
exec fish -l
time sleep 1
string split , a,b,c
math 1 + 2 '*' 3
complete -c mytool -s h -l help -d 'Show help'
bind \cr history-search
status is-interactive
echo a&b a=b [ok] x,y
