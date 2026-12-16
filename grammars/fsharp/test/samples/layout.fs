module Layout

(* "(*" *)
let ok = 1
(* "*)" (* nested *) *)
let read () =
// note
    1

let local () =
    let x = 1
// note
    x

let choice =
#if DEBUG
    1
#else
    2
#endif
let next = 3

let afterBlock () =
(* outside *)
    42

(* let c = '"' *)
let preserved = 4

let leading =
(* note *) 1
let following = 4

let update () =
    let x = 1
#if DEBUG
    x + 1
#else
    x
#endif
let outside = 4

let nested =
#if A
#if B
    1
#else
    2
#endif
#else
    3
#endif
let finalValue = 4
