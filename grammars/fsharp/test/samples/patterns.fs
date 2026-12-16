module Numbers
let (|Even|Odd|) n = if n % 2 = 0 then Even else Odd
let rec sum = function
    | [] -> 0
    | Even n :: rest -> n + sum rest
    | _ :: rest -> sum rest
