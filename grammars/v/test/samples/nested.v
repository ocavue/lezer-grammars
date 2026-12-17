struct Entry[T] {
	value T
}

fn main() {
	a := map[string][]map[string]int{}
	b := []map[string]int{}
	c := [][]map[int][]Entry[string]{}
	d := map[int]map[string][][]map[int]Entry[int]{}
	println([a.len, b.len, c.len, d.len])
}
