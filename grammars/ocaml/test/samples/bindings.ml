let ( let* ) = Option.bind
let sum a b =
  let* x = a in
  let* y = b in
  Some (x + y)
let f = fun x : int -> x
let outer =
  let ok = 1 in
  let next = true in
  print_int ok;
  next

let x =
let a = while
let b = false in b do () done in a

let y =
let a = for i = 0 to
let b = 2 in b do () done in a

let z =
let a = for i = 2 downto
let b = 0 in b do () done in a
