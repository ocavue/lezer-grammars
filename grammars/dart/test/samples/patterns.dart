String classify(Object? value) {
  switch (value) {
    case null:
      return 'null';
    case int n when n < 0:
      return 'negative';
    case 0 || 1:
      return 'small';
    case > 100 && < 1000:
      return 'medium';
    case String s:
      return 'string $s';
    case [int first, ...var rest]:
      return 'list $first $rest';
    case {'name': String name, 'age': int age}:
      return 'map $name $age';
    case (int x, int y):
      return 'record $x $y';
    case (name: var n, :var age):
      return 'named $n $age';
    case Point(x: 0, :var y):
      return 'point $y';
    case final double d?:
      return 'double $d';
    case const [1, 2]:
      return 'const';
    case -1:
      return 'minus one';
    case Color.red:
      return 'red';
    case _:
      return 'other';
    default:
      return 'default';
  }
}

void destructure(Map<String, Object?> json) {
  var (a, b) = (1, 2);
  final [x, y, ...] = [1, 2, 3];
  var {'id': id} = json;
  final Point(:x, :y) = point;
  (a, b) = (b, a);
  if (json case {'user': String user}) {
    print(user);
  }
  for (final (key, value) in pairs) {
    print('$key=$value');
  }
  for (var MapEntry(:key, :value) in json.entries) {}
  final label = switch (value) {
    int() => 'int',
    String() || num() => 'other',
    (_, _) as (int, int) => 'pair',
    _ => 'unknown',
  };
}
