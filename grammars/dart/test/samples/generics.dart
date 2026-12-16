void generics() {
  List<int> numbers = <int>[];
  Map<String, List<int>> nested = {};
  Map<String, Map<String, List<int>>> deep = {};
  final result = convert<int, String>(42);
  final empty = List<String>.empty(growable: true);
  final filled = List<int>.filled(3, 0);
  var cmp = a < b;
  var both = (a < b, c > d);
  f(a < b, c > d);
  T first<T>(List<T> items) => items[0];
  int Function(int)? callback;
  void Function<T>(T value) generic;
  Future<List<Map<String, dynamic>>>? future;
  (int, String) record = (1, 'a');
  ({int x, int y}) point = (x: 1, y: 2);
  (int, {String name})? mixed;
  var instance = identity<int>;
  if (x is List<int>) {}
  var casted = y as Map<String, int>;
}

class Cache<K extends Object, V> {
  final Map<K, V> _map = <K, V>{};
  V? operator [](K key) => _map[key];
}
