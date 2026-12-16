echo $HOME $PATH[1] $PATH[2..-1] $argv[..2]
echo $$name $$name[1]
echo $list[(count $list)]
echo $list[1 3 5]
echo $list[-1..1]
echo $list[$i][1]
echo {$HOME}/bin
echo {a,b,c}.txt file{1,2}{x,y}
echo {}
echo ~ ~/src ~user/src
echo *.fish **/*.fish file?.txt
echo $status $pipestatus $fish_pid $last_pid
set -l name value
set -l list one two three
