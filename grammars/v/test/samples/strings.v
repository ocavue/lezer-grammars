fn main() {
	// Preserve the literal dollar sign.
	name := r'$home'
	println('path\t${name.to_upper()}')
	println(`λ`)
	n := 12
	width := 6
	println('${n:(width)d}')
	println('${n:-+6d}')
	println(n)
}
