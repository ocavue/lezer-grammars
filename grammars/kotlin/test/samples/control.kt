fun control(x: Any, list: List<Int>) {
    if (x is String) println(x.length) else if (x is Int) {
        println(x)
    } else {
        println("other")
    }

    when (x) {
        0, 1 -> println("small")
        in 2..10 -> println("medium")
        !in list -> {}
        is String -> println(x)
        !is Number -> {}
        else -> println("big")
    }

    when {
        x == 1 -> 1
        else -> 2
    }

    when (val y = compute()) {
        is Int if y > 0 -> y
        else -> 0
    }

    for (i in 0 until 10) println(i)
    for ((k, v) in map) {
        println("$k=$v")
    }
    for (item: Int in list) continue

    while (running) {
        if (done) break
    }
    do {
        step()
    } while (more())

    loop@ for (i in list) {
        for (j in list) {
            if (j > i) continue@loop
            if (j < 0) break@loop
        }
    }

    list.forEach lit@{
        if (it == 0) return@lit
    }

    val r = try {
        parse()
    } catch (e: IllegalArgumentException) {
        null
    } catch (e: Exception) {
        throw RuntimeException(e)
    } finally {
        cleanup()
    }
    return
}
