module type T = S with type t = int
module F = functor (X : S) -> struct let x = X.x end
let%test _ = true
let a = [%foo 1]
[%%foo let a = 2]
let x = [|1; 2|]
let y = a.(0)
