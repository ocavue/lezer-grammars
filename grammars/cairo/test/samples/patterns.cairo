fn inspect<T, +Drop<T>>(item: Option<T>, pair: (Point, u8)) {
    let (Point { x: mut left, .. }, tag) = pair;
    let Option::Some(value) = item else { return; };
    match tag {
        0 | 1 => left += 1,
        _ => consume::<T>(value, ref left),
    };
}

fn next<I, +Iterator<I>[Item: u8]>(ref iter: I) {
    if let Some(x) = iter.next() && x > 0 {
        consume(x);
    }
}
