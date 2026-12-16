ls -la
ls --long --all
ls | where size > 10kb | sort-by name
str replace --all "a" "b"
path join "a" "b"
http get https://example.com/api?q=1 --headers [Accept application/json]
^git status
^$env.EDITOR file.txt
cd ..
cd -
echo foo; echo bar
open data.csv
| where name =~ "x"
| first 3
cat file.txt o> out.txt
build e> err.log
build out+err> all.log
build o>> out.log
build e>| lines
build o+e>| str trim
ls *.nu
rm ./tmp/**/*.bak
sort-by --reverse=true size
(ls | length)
`c++` -E main.c
`my cmd` arg | complete
