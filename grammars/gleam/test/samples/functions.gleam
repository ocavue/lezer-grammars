pub fn greet(name: String, with greeting: String) -> String {
  greeting <> ", " <> name
}

fn ignore(_value: a, from _source: b) -> Nil {
  Nil
}

@external(erlang, "lists", "reverse")
@external(javascript, "./ffi.mjs", "reverse")
pub fn reverse(list: List(a)) -> List(a)

@deprecated("Use add instead")
pub fn plus(a, b) {
  a + b
}

pub fn higher() {
  let double = fn(x) { x * 2 }
  let add_one = add(_, 1)
  let typed = fn(x: Int) -> Int { x + 1 }
  greet(with: "Hi", name: "Ann")
  let label = "x"
  wrap(label:)
  double(typed(3))
}

pub fn uses() {
  use <- bool.guard(when: False, return: Nil)
  use a, b <- with_two()
  use c: Int <- result.try(Ok(1))
  a + b + c
}
