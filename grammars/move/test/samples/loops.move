module 0x42::bits {
    public fun count(x: u64): u8 {
        let n = 0u8;
        while (x > 0) {
            if ((x & 1) == 1) n = n + 1;
            x = x >> 1;
        };
        n
    }
}
