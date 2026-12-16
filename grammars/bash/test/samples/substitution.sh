now=$(date +%s)
old=`date`
nested=$(echo $(echo inner))
quoted="$(echo "a b" | tr ' ' '_')"
echo "Files: $(ls | wc -l)"
result=$(
  cd /tmp
  ls -1
)
echo `echo backtick` and "`echo inside quotes`"
case_in_sub=$(case x in x) echo x ;; esac)
diff <(ls a) >(cat)
