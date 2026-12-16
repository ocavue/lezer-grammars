fun lambdas() {
    val square = { x: Int -> x * x }
    val add: (Int, Int) -> Int = { a, b -> a + b }
    val noArgs = { println("hi") }
    val unused = { _: Int, v: String -> v }
    map.forEach { (key, value) -> println(key) }
    list.fold(0) { acc, n -> acc + n }
    run {
        println("block")
    }
    thread(start = true) { work() }
    val receiver: String.() -> Int = { length }
    val nullableFn: ((Int) -> Unit)? = null
    val suspending: suspend () -> Unit = {}
    with(builder) {
        append("x")
    }
    items.sortedWith(compareBy({ it.a }, { it.b }))
    launch { delay(100) }
}
