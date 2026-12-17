module 0x42::meter {
    const E_LIMIT: u64 = 1;

    struct Meter has key {
        value: u64,
        limit: u64,
    }

    public entry fun open(owner: &signer, limit: u64) {
        move_to(owner, Meter { value: 0, limit });
    }

    /// Record usage without exceeding the limit.
    public entry fun add(owner: address, amount: u64) acquires Meter {
        let meter = borrow_global_mut<Meter>(owner);
        assert!(amount <= meter.limit - meter.value, E_LIMIT);
        meter.value = meter.value + amount;
    }

    #[view]
    public fun remaining(owner: address): u64 acquires Meter {
        let meter = borrow_global<Meter>(owner);
        meter.limit - meter.value
    }
}
