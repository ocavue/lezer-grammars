fi
echo after stray fi
echo a ) b
echo after stray paren
;; echo x
echo after stray case end
done
echo after stray done
echo && && echo
echo after double and
then echo x
echo after stray then
echo $(( 1 + ))
echo after bad arithmetic
[[ -f ]] ]]
echo after bad test
echo "unclosed at the end $(echo
