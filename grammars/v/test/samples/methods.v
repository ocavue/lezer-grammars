enum Mode {
	auto
	manual
}

fn (m Mode) enabled() bool {
	return m == .auto
}

fn main() {
	assert Mode.auto.enabled()
}
