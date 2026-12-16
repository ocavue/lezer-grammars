pub fn classify(x, y) {
  case x, y {
    0, 0 -> "origin"
    a, _ if a > 1 -> "right"
    1, b | 2, b if b == 0 || b == 1 -> "axis"
    -1, _ -> "minus one"
    _, _ -> "other"
  }
}

pub fn patterns(value) {
  case value {
    #(a, b) -> a + b
    [] -> 0
    [first] -> first
    [first, second, ..rest] -> first + second + sum(rest)
    [_, ..] -> 1
    Ok(Some(x)) as whole -> x
    Error(reason: e) -> e
    option.Some(1.5) -> 2
    "prefix" <> rest -> rest
    "a" as a <> rest -> a <> rest
    <<a:size(8), b:bits>> -> a
    Rgb(r:, ..) -> r
    _discarded -> {
      let x = 1
      x
    }
  }
}
