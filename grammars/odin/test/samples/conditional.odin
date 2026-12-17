package conditional

sum :: proc(ok: bool, x: int, y: int) -> int {
    return ok ? x +
        y : y
}

runtime_choice :: proc(ok: bool, x: int, y: int) -> int {
    return ok ? x if ok else y : y
}

static_choice :: proc(ok: bool, x: int, y: int) -> int {
    return ok ? x when true else y : y
}

prefix :: proc(ok: bool, data: []int, start: int, stop: int) -> []int {
    return ok ? start < stop ? data[start:stop] : data[:stop] : data
}
