type Handler = (Int) -> Bool

let identity = fn(a) { a }
let enabled = true || false && false

fn repeat() -> Unit {
  for i = 0; i < 3; i = i + 1 {
    println(i)
  }
}
