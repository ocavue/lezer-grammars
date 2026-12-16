object Broken {
  val a = (1 +
  val b = 2
  def f(x: Int = x
  def g(x: Int) = x
  val s = "unterminated
  val t = "ok"
  case class (x: Int)
  case class Fine(x: Int)
}

object Unclosed {
  val s = "abc
  val t = s"abc $
  def ok = 1
}
