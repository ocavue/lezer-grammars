public import io = std.stdio;
interface Shape { double area() const; }
final class Square : Shape
{
    private double side;
    this(double s) { side = s; }
    override double area() const { return side ^^ 2; }
}
struct Pair(T) { T left, right; }
enum Color { red, green = 4, blue }
union Bits { float f; uint n; }
