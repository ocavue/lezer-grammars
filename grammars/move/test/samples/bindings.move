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

    struct P(u64, u64) has drop;
    public fun pos(p: P): u64 {
        let P(a, ..) = p;
        a
    }
    public fun lam(s: S): u64 {
        let f = |S { a, .. }: S| a;
        f(s)
    }
    public fun last(p: P): u64 {
        let f = |P(.., b): P| b;
        f(p)
    }
}
