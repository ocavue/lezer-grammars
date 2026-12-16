# Prompt and helpers for an interactive fish session
set -gx EDITOR nvim
set -gx PATH ~/.local/bin $PATH
set -l fish_greeting

abbr --add gco 'git checkout'
abbr --add gst 'git status --short'

function mkcd --argument-names dir --description 'Create a directory and enter it'
    if test -z "$dir"
        echo "usage: mkcd DIR" >&2
        return 1
    end
    mkdir -p -- $dir; and cd $dir
end

function fish_prompt
    set -l last_status $status
    set -l branch (git branch --show-current 2>/dev/null)
    if test $last_status -ne 0
        set_color red
    else if set -q SSH_TTY
        set_color yellow
    else
        set_color green
    end
    echo -n (prompt_pwd)
    test -n "$branch"; and echo -n " ($branch)"
    set_color normal
    echo -n ' $ '
end

for file in *.fish conf.d/{aliases,paths}.fish
    switch $file
        case '*_test.fish'
            continue
        case '*'
            source $file 2>/dev/null || echo "skipped $file"
    end
end

set -l count (count $argv)
echo "Arguments: $argv[1..2] of $count" | string upper
