module 0x42::bindings {
    struct S has drop { a: u64, b: u64 }
    public fun first(s: S): u64 {
        let S { a, .. } = s;
        a
    }
    public fun twice(n: u64): u64 {
        let f = |x: u64| x + x;
        f(n)
    }
}
