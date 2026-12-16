(print 1 -1 +7 -1.5 .5 0xFF 0x1p4 1e3 1e-3 1E+10 1_000 .inf -.inf .nan)
(print nil true false ...)
(print :keyword :a.b :a:b :# :->)
(print "plain" "tab\tnewline\n" "quote \" backslash \\")
(print "decimal \65 hex \x41 unicode \u{48}\u{1F600}")
(print "multi-line
string with \"escapes\"
  and indentation")
(print "line \
continuation" "\z
     skipped")
(print a.b.c obj.field ?.a.b)
(obj:method 1 2)
(: obj :method 1 2)
(print (. t :a :b) (?. t :a) (length t) (# t))
(print .infinity .inf.x .inf -.nan)
