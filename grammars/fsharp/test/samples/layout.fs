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
