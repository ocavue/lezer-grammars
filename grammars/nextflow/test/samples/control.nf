def fraction(value: Integer, total: Integer) -> Double {
    assert total > 0 : 'empty batch'
    return value / total / 100
}

workflow {
    try {
        println fraction(7, 18)
    } catch (e) {
        log.warn(e.message)
    }
}
