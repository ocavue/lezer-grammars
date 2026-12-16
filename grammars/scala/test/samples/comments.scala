// A line comment
/* A block comment */
/* Outer /* nested */ still a comment */

/**
 * Scaladoc for [[Greeter]].
 *
 * @param name the name
 */
class Greeter(name: String) { // trailing comment
  /** Says hello. */
  def greet(): String = /* inline */ s"Hello, $name"

  // comment between members

  def bye(): String =
    // comment inside an indented body
    "Bye"
}
