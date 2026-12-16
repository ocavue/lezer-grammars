local n = 0b1100_0011 + 0xFF_FF
n //= 1_000
n ^= 2
n *= -2^3
n /= .5
n %= 8
n -= 1
label ..= if n > 0 then "up" elseif n == 0 then "flat" else "down"
