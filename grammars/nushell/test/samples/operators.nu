let a = 1 + 2 * 3 - 4 / 5
let b = 7 // 2 mod 3
let c = 2 ** 10
let d = [1] ++ [2]
let e = $x == 1 and $y != 2 or not $z
let f = $s =~ "a" and $s !~ "b"
let g = $s like "a" or $s not-like "b"
let h = 1 in [1 2] and 3 not-in [1 2]
let i = {a: 1} has a and {a: 1} not-has b
let j = "abc" starts-with "a" xor "abc" ends-with "c"
let k = 5 bit-and 3 bit-or 1 bit-xor 2
let l = 1 bit-shl 2 bit-shr 1
let m = $x < 1 or $x <= 2 or $x > 3 or $x >= 4
$x += 1
$x -= 1
$x *= 2
$x /= 2
$l ++= [3]
ls | where size > 1kb and name !~ test
