void expressions() {
  var a = 1 + 2 * 3 - 4 / 5 ~/ 6 % 7;
  var b = a << 2 | a >> 1 & a ^ ~a;
  var c = a >>> 3;
  var d = a < b && b > c || !(a == c) && a != b;
  var e = a <= b ? 'le' : 'gt';
  var f = maybe ?? fallback;
  maybe ??= 3;
  a += 1;
  a -= 1;
  a *= 2;
  a ~/= 2;
  a++;
  --a;
  var g = obj?.field?.method();
  var h = obj!.field!;
  var i = list?[0];
  var j = value as int;
  var k = value is String;
  var l = value is! num;
  var m = -a;
  var n = await future;
  var o = (int x) => x * 2;
  var p = (x, y) {
    return x + y;
  };
  var q = () async => await load();
  var r = <T>(T value) => value;
  var s = throw StateError('bad');
  var t = Foo.new;
  var u = const Point(1, 2);
  var v = new Point(1, 2);
  var w = (1, 2);
  var x = (1, name: 'two');
  var y = (first: 1, second: 2);
  var z = w.$1 + x.name.length;
  final paint = Paint()
    ..color = Colors.red
    ..strokeWidth = 2.0
    ..style?.apply();
  obj
    ?..first = 1
    ..second[0] = 2;
  final list = [1, 2, 3]..sort();
  print(0x1F + 1_000_000 + 1.5e10 + .5);
}
