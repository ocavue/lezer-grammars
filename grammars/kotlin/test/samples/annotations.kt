@file:Suppress("UNUSED")
@file:JvmName("Utils")

package demo

@Target(AnnotationTarget.CLASS, AnnotationTarget.FUNCTION)
@Retention(AnnotationRetention.SOURCE)
annotation class Marker

@Marker
@Deprecated("Use other", ReplaceWith("other()"), level = DeprecationLevel.WARNING)
class Annotated @Inject constructor(@param:Named("x") val x: String) {
    @get:JvmName("getY")
    val y = 1

    @Suppress("UNCHECKED_CAST")
    fun f(@Ann arg: Int) = arg as @Ann Int

    @[JvmStatic Synchronized]
    fun g() {}
}
