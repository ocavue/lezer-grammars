/* Extract a prefix /* without a bounds check at the call site */. */
fn prefix(data []u8) ![]u8 {
	if data.len == 0 {
		return error('missing data')
	}
	return data#[..2]
}

fn main() {
	println(prefix('hi'.bytes()) or { []u8{} })
}
