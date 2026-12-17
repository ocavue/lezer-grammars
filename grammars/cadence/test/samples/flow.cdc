// Count positive entries
fun count(_ values: [Int]): Int {
    var n = 0
    for value in values {
        if value < 1 { continue }
        n = n + 1
    }
    return n
}
