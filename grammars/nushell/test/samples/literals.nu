let list = [1 2 3]
let commas = [a, b, c]
let table = [[a b]; [1 2] [3 4]]
let mixed = [1 "two" three $list (ls) ...$list]

let r1 = 1..10
let r2 = 1..<10
let r3 = ..5
let r4 = 1..2..10
let r5 = 0..($n - 1)
let r6 = 1..

let v = $x
let e = $env.PATH
let h = $env.HOME?
let i = $in
let n = $nu.home-path
let c = $x.a.0?
let d = $x.a!
let q = $x."b c"
let s = (ls).0.name

let size = 10kb
let dur = 5sec
let day = 1day
let hex = 0x1f
let bin = 0b101
let oct = 0o17
let big = 1_000
let sci = 1.5e3
let neg = -42
let date = 2024-01-01
let stamp = 2024-01-01T10:00:00+02:00
let bytes = 0x[ff 00]
let yes = true
let no = false
let nothing = null
