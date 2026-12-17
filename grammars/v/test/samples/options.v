fn first(xs []int) ?int {
	if xs.len == 0 {
		return none
	}
	return xs[0]
}

fn main() {
	n := first([5]) or { 0 }
	println(n)
}
