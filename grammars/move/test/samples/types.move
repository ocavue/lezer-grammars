module 0x42::boxes {
    struct Box<phantom K, T: drop + store> has drop, store { item: T }
    public fun read<K, T: drop + store>(b: &Box<K, T>): &T { &b.item }
    public fun wrap(n: u8): Box<bool, vector<vector<u8>>> {
        Box { item: vector[vector[n]] }
    }
}
