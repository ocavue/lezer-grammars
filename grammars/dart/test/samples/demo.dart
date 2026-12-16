import 'dart:async';
import 'package:http/http.dart' as http show get;

/// A shape with an area.
sealed class Shape {
  const Shape();
  double get area;
}

final class Circle extends Shape {
  const Circle(this.radius);
  final double radius;

  @override
  double get area => 3.14159 * radius * radius;
}

class Square extends Shape {
  Square(this.side) : assert(side >= 0);
  final double side;

  @override
  double get area => side * side;
}

String describe(Shape shape) => switch (shape) {
      Circle(radius: var r) when r > 10 => 'big circle',
      Circle() => 'circle',
      Square(:final side) => 'square of $side',
    };

Future<void> main() async {
  final shapes = <Shape>[const Circle(2), Square(3)];
  for (final shape in shapes) {
    print('${describe(shape)}: ${shape.area.toStringAsFixed(2)}');
  }
  final response = await http.get(Uri.parse('https://dart.dev'));
  final (code, length) = (response.statusCode, response.body.length);
  final buffer = StringBuffer()
    ..write('status: $code')
    ..write(', bytes: $length');
  print(buffer.toString());
}
