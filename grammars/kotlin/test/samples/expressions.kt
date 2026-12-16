fun main() {
    val sum = a + b * c - d / e % f
    val cmp = a < b && c >= d || !flag
    val eq = x == y && x !== z
    val range = 1..10
    val open = 0..<n
    val elvis = maybe ?: return
    val safe = user?.address?.city
    val sure = value!!.length
    val cast = obj as String
    val safeCast = obj as? String
    val check = obj is List<*> && obj !is Set<*>
    val member = x in list && y !in set
    val infix = 1 to "one"
    val steps = 10 downTo 0 step 2
    val ref = ::println
    val ref2 = String::length
    val cls = Foo::class.java
    val generic = listOf<String>("a")
    val cmp2 = a < b
    val cmp3 = a < b == c > d
    val idx = matrix[i][j]
    val neg = -x + +y
    i++
    --j
    total += 5
    flags[0] = true
    val obj = object : Runnable {
        override fun run() {}
    }
    val anon = fun(x: Int): Int { return x * 2 }
    val t = this@Outer
    super<Base>.foo()
    val n = null
    val bool = true
    val `weird name` = 1
    val sel = if (a > b) a else b
    val parens = (a + b) * c
}
