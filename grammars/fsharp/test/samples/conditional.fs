module Conditional

let wideFirst =
#if DEBUG
        1
#else
    2
#endif
let ok = 4

let narrowFirst =
#if DEBUG
    1
#else
        2
#endif

let nested =
#if A
#if DEBUG
            1
#else
        2
#endif
#else
    3
#endif

let classify x =
    match x with
#if DEBUG
    | 0 -> 0
#endif
    | _ -> 1

let choose x =
    match x with
#if A
#if DEBUG
    | 1 -> 1
#else
    | 2 -> 2
#endif
#endif
    | _ -> 3

let wrapped x =
#if DEBUG
        match x with
#if A
        | 0 -> 0
#endif
        | _ -> 1
#else
    2
#endif
let last = 4
