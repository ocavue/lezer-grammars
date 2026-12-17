fn main() {
	mut ids := map[string]int{}
	ids['a'] = 0xff
	assert ids['a'] == 0b1111_1111
}
