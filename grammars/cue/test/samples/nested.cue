#Job~J: {}
raw: #"abc\#"#def"#
data: '\('x')'
tagged: "x" @tag(#"a"b"#)
note: "\( // hi
	x)"
pad: "\(  x)"
mix: [##"a\##"##b"##, '\(f(')', "\(x)"))', 3]
attrs: 1 @meta(fn(#")"#), "x") @next(y)
pair: "\(f("a"))\(x)"
