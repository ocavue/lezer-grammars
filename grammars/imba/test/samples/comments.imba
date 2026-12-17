#!/usr/bin/env imba
# A line comment
// Another line comment
let a = 1 # trailing
let b = 2 // trailing

###
A block comment
	with "quotes" and <tags>
###
def foo
	# comment above
	let x = 1
# comment at column zero
	x

/* JavaScript comment */
let private = #name
let url = 'http://example.com' # not // a comment
