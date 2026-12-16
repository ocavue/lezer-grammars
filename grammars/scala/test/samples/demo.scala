package example.shapes

import scala.annotation.tailrec
import scala.util.{Failure, Success, Try}

/** A shape that knows its own area. */
sealed trait Shape:
  def area: Double

final case class Circle(radius: Double) extends Shape:
  def area: Double = math.Pi * radius * radius

final case class Rect(width: Double, height: Double) extends Shape:
  def area: Double = width * height

enum Color(val rgb: Int):
  case Red extends Color(0xff0000)
  case Green extends Color(0x00ff00)

object Shapes:
  given Ordering[Shape] = Ordering.by(_.area)

  extension (s: Shape)
    def describe: String = s match
      case Circle(r) if r > 10 => s"big circle of radius $r"
      case c @ Circle(_)       => s"circle with area ${c.area}%.2f"
      case Rect(w, h)          => f"rect $w%.1f x $h%.1f"

  @tailrec
  def sum(xs: List[Shape], acc: Double = 0.0): Double =
    xs match
      case Nil          => acc
      case head :: tail => sum(tail, acc + head.area)

  @main def run(args: String*): Unit =
    val shapes = List(Circle(1.5), Rect(2, 3_000L))
    for shape <- shapes.sorted if shape.area > 1 do
      println(shape.describe)
    Try(args.head.toInt) match
      case Success(n) => println(n)
      case Failure(e) => println(e.getMessage)
end Shapes
