true := "x"
false := "y"
else := if true == false { "a" } else { true }
both := true + false

if:
    echo if

else: if
    echo {{ true }} {{ false }}

set quiet := true
set fallback := false
