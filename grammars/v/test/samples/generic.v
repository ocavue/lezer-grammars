struct Box[T] {
	value T
}

fn wrap[T](item T) Box[T] {
	return Box[T]{ value: item }
}

fn main() {
	assert wrap[int](3).value == 3
}
