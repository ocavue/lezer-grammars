fun f(where: Op?) {
    x()
    where?.let { g(it) }
    by.size
}

class A(private vararg val xs: Int)

fun and(b: Op<Boolean>?.() -> Op<Boolean>) = b
