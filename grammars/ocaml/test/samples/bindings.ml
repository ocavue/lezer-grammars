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
