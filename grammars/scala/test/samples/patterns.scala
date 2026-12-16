object Patterns:
  def check(x: Any): String = x match
    case 0 | 1 | 2                => "small"
    case -1                       => "minus one"
    case s: String if s.nonEmpty  => s
    case list @ List(1, _*)       => list.toString
    case List(first, rest*)       => first.toString
    case head :: tail             => head.toString
    case (a, b)                   => a.toString
    case Some(value: Int)         => value.toString
    case p @ Point(x, y) if x > y => p.toString
    case `expected`               => "same"
    case Color.Red                => "red"
    case _: Exception | _: Error  => "failure"
    case s"key=$value"            => value
    case 'c'                      => "char"
    case true                     => "yes"
    case null                     => "null"
    case _                        => "other"

  val (left, right) = pair
  val Some(found) = maybe: @unchecked
  val first :: _ = xs: @unchecked
  for (k, v) <- map do println(k)
  val handler: PartialFunction[Throwable, Int] = {
    case e: IllegalArgumentException => 1
    case _                           => 0
  }

val pairs = entries.map { case (k, v) =>
  val parts =
    v.split(",")
  (k, parts)
}
