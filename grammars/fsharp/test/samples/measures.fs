module Travel
[<Measure>] type km
let trips = [| for i in 1..4 -> float i * 1.5<km> |]
let mask = 0xFFuy
let inline twice f x = f (f x)
let types = [typeof<int>]
let whole = 1.
let steps = [1..2..9]
let exponent = 1.e3
let singleValue = 1.f
let small = 2.E-3f
