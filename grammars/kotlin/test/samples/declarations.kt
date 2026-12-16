package a.b.c

import a.b.*
import a.b.C as D

typealias Handler = (String) -> Unit

abstract class Base<T : Comparable<T>>(protected val value: T) : Comparable<Base<T>> {
    abstract fun compute(): T
    override fun compareTo(other: Base<T>): Int = value.compareTo(other.value)
}

open class Child @Inject constructor(value: Int) : Base<Int>(value), Runnable {
    init {
        println("init")
    }

    constructor() : this(0)

    override fun compute() = value * 2
    override fun run() {}

    companion object {
        const val MAX = 10
        @JvmStatic fun create(): Child = Child()
    }

    inner class Inner
}

enum class Color(val rgb: Int) {
    RED(0xFF0000),
    GREEN(0x00FF00) {
        override fun toString() = "green"
    },
    BLUE(0x0000FF);

    fun hex() = rgb.toString(16)
}

@JvmInline
value class Password(private val s: String)

interface Shape {
    val area: Double
    fun draw() { println("draw") }
}

fun interface Predicate<in T> {
    fun accept(t: T): Boolean
}

object Registry : Shape by DefaultShape {
    var count = 0
        private set
    lateinit var name: String
    val lazyValue: String by lazy { "x" }
}

annotation class Fancy(val why: String)

class Box<out T>(val item: T) where T : Any

inline fun <reified T> Any.isA(): Boolean = this is T

fun <T> List<T>.second(): T = this[1]

val String.lastChar: Char get() = this[length - 1]

var counter: Int = 0
    get() = field
    set(value) {
        field = value
    }

private tailrec fun fact(n: Long, acc: Long = 1): Long = if (n <= 1) acc else fact(n - 1, acc * n)

fun varargs(vararg xs: Int, block: suspend () -> Unit = {}) {}

expect fun platform(): String
