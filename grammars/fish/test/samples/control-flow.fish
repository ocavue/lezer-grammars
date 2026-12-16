if test -f ~/.config/fish/local.fish
    source ~/.config/fish/local.fish
else if test -d /etc/fish
    echo system
else
    echo none
end

if not set -q TMUX; and status is-interactive
    tmux attach
end

while read -l line
    echo $line
    test $line = stop; and break
end < input.txt

for i in (seq 1 3)
    echo $i
end

for x in a b c; echo $x; end

switch (uname)
    case Linux
        echo linux
    case Darwin FreeBSD
        echo bsd
    case '*'
        echo other
end

begin
    echo grouped
end | sort

begin; echo one; echo two; end >/dev/null

{ echo braces; echo block }

true && echo yes || echo no
false; or echo fallback
! test -e missing
