package storage

Id :: distinct u64
State :: enum { Open, Closed }
Flags :: bit_set[State]
Value :: union { int, string }
Table :: struct {
    entries: map[Id]Value,
    history: [dynamic]State,
    next: ^Table,
}
