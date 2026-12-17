package expressions

import `core:fmt`
Unit :: 1.
Scale :: 1.e3
Count :: 0d_123

choose :: proc(ok: bool, x, y: int) -> int {
    return ok ? x : y
}

show :: proc() {
    for i in 1..=3 {
        n := i > 1 ? Count : i
        fmt.println(choose(i == 2, n, i))
    }
}

unwrap :: proc(value: union {int, string}) -> int {
    n: int = value.?
    return n
}
