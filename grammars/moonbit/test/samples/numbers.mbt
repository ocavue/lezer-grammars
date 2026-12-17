test {
  let mask = 0xffUL
  let bits = (0b1010U << 2) | 0o7U
  let ratio = 1_000.25e-2F
  let exact = 0x1.8p+1
  for i in 1..=3 {
    println((mask, bits, ratio, exact, i))
  }
}
