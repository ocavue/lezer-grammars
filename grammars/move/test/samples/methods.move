module 0x42::pairs {
    struct Pair<T> has drop { first: T, second: T }
    fun choose<T: copy + drop>(self: Pair<T>): T { self.first }
    public fun pick(): u64 {
        let p = Pair { first: 5, second: 7 };
        p.choose<u64>()
    }
}
