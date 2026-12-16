pub fn main() {
  let x = 1 + 2 * 3 - 4 / 5 % 6
  let y = 1.0 +. 2.0 *. 3.0 -. 4.0 /. 5.0
  let z = x == 1 && x != 2 || x < 3 && x <= 4 && x > 5 && x >= 6
  let f = y <. 1.0 || y <=. 2.0 || y >. 3.0 || y >=. 4.0
  let s = "a" <> "b"
  let n = -x
  let b = !z
  let block = {
    let inner = 1
    inner + 1
  }
  let tuple = #(1, "two", 3.0)
  let first = tuple.0
  let list = [1, 2, ..[3, 4]]
  let record = Point(..origin, x: 1)
  let assert Ok(value) = parse(s) as "parse failed"
  let assert [head, ..] = list
  echo value
  echo s as "label"
  assert x == 7 as "maths"
  case x {
    0 -> todo
    1 -> todo as "not yet"
    _ -> panic as "impossible"
  }
  list
  |> echo
  |> list.map(fn(item) { item + 1 })
}
