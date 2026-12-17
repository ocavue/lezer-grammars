module 0x42::status {
    enum State has drop { Idle, Busy(u64) }
    fun load(s: State): u64 {
        match (s) { State::Idle => 0, State::Busy(n) => n }
    }
}
