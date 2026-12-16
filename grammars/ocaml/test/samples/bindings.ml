let ( let* ) = Option.bind
let sum a b =
  let* x = a in
  let* y = b in
  Some (x + y)
