struct Box[T] {
	value T
}

fn rows() []map[string]int {
	return [{
		'x': 1
	}]
}

fn main() {
	a := map[string]Box[int]{}
	b := []Box[int]{}
	c := {
		'ab': 2
	}
	println([a.len, b.len, c.len, rows().len])
}
