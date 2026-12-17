fn update(ref n: u32, xs: Span<u32>) {
    let twice = |x: u32| x * 2;
    for i in 0..=3 {
        n += twice(*xs[i]) % 7;
    }
    while n != 0 && n < 32 {
        n = (n & 3) ^ 4 | 1;
        if n == 5 { break; }
    }
}

fn head(xs: Span<u32>) -> Option<u32> {
    let value = xs.get(0)?;
    Some(*value)
}
