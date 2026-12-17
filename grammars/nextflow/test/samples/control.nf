def fraction(value: Integer, total: Integer) -> Double {
    assert total > 0 : 'empty batch'
    return value / total / 100
}

workflow {
    def (a, b) = [1, 2]
    def (label: String, count: Integer) = ["reads", 2]
    if (label !instanceof java.lang.String) { println count }
    def power = 2 * 3 ** 4
    if (a !in [b]) { println power }
    if (b !instanceof String) { println b }
    if (!input) { println a }
    try {
        println fraction(7, 18)
    } catch (e) {
        log.warn(e.message)
    }
}
