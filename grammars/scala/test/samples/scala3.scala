package app:
  object Main:
    def classify(n: Int): String =
      if n < 0 then "negative"
      else if n == 0 then
        "zero"
      else
        val big = n > 100
        if big then "big" else "small"
    end classify

    def loop(n: Int): Unit =
      var i = 0
      while i < n do
        i += 1
        println(i)

    def total(xs: List[Int]): Int =
      val pairs =
        for
          x <- xs
          if x > 0
          y = x * 2
        yield y
      pairs.sum

    def safe(f: => Int): Int =
      try f
      catch
        case _: ArithmeticException => 0
      finally println("done")

    val doubled = List(1, 2, 3).map: x =>
      x * 2

    val summary = List(1, 2).foldLeft(0):
      (acc, x) => acc + x

  trait Monoid[A]:
    def empty: A
    extension (x: A) def combine(y: A): A

  given intMonoid: Monoid[Int] with
    def empty = 0
    extension (x: Int) def combine(y: Int) = x + y

  given [A](using m: Monoid[A]): Monoid[List[A]] with
    def empty = Nil
    extension (xs: List[A]) def combine(ys: List[A]) = xs ++ ys

  opaque type UserId = Long
  object UserId:
    def apply(id: Long): UserId = id

  inline def debug(inline msg: String): Unit = println(msg)
  transparent inline def pick(b: Boolean) = if b then 1 else "one"

  type Elem[X] = X match
    case String      => Char
    case Array[t]    => t
    case Iterable[t] => t

  type Pair = [A] =>> (A, A)
  type Handler = (Int, String) ?=> Boolean
  type Either3 = Int | String | Boolean
  type Both = Serializable & Product

  def poly[F[_], G[_]](f: [X] => F[X] => G[X]) = ()
  def wild(xs: List[?]): Int = xs.size

  enum Tree[+T]:
    case Leaf(value: T)
    case Node(left: Tree[T], right: Tree[T])
    case Empty

  export Main.{classify, loop as run}
  import scala.collection.immutable.*
  import Main.given
end app

object Extras:
  val evens = List(1, 2, 3).collect:
    case n if n % 2 == 0 => n
  val label = evens.size.match
    case 0 => "none"
    case _ => "some"
  val Point(x = px) = Point(1, 2)
end Extras
