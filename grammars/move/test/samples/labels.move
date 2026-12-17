module 0x42::nested {
    public fun outer() {
        'out: loop { loop { break 'out } }
    }
    public fun bits(x: u64): u64 { x >> 2 }

    public fun skip(n: u64) {
        'next: while (n > 0) {
            n -= 1;
            if (n == 2) continue 'next;
        }
    }
}
