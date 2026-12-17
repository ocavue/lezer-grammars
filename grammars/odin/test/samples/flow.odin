package counters

score :: proc(limit: int) -> int {
    total := 0
    for i in 0..<limit {
        switch i % 3 {
        case 0: continue
        case 1: total += i
        case: total -= 1
        }
    }
    return total
}
