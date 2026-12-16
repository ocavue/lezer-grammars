let calc x = -x + 2 * 3 ** 4 ** 5
let push x xs = x :: x :: xs @ []
let check x = x > 0 && x mod 2 = 0 || false
let run f = f (); let x = f () in f (); x
let store r a b = r := a, b
let size r = !r.bytes
let x = f @@ r.f <- b
let x = a + b.(i) <- c
