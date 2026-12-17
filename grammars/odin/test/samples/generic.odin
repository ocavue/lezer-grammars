package pairs

Pair :: struct($T: typeid) { left, right: T }

@(require_results)
swap :: proc(p: Pair($T)) -> Pair(T) {
    return {p.right, p.left}
}
