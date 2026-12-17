type Handler = (Int) -> Bool

let identity = fn(a) { a }
let enabled = true || false && false

fn repeat() -> Unit {
  for i = 0; i < 3; i = i + 1 {
    println(i)
  }
}

let fetch = async fn(a) { a }

fn prepare() -> Unit {
  let work = async fn(value : Int) -> Int { value + 1 }
  ignore(work)
}
