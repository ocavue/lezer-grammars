type
  Foo = int
  Bar = string
const
  first = 1
  second = 2
let
  a = first
  b = second
var
  x: Foo = a
  y: Bar = "test"
let c = 1; let d = 2
proc total(p: int; q: int): int =
  let m = p; let n = q
  m + n
echo total(c, d), x, y, b
