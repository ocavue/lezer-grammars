void collections(bool flag, List<int>? extra) {
  var list = [1, 2, 3];
  var set = {1, 2, 3};
  var map = {'a': 1, 'b': 2};
  var emptyMap = <String, int>{};
  var emptySet = <int>{};
  var constList = const [1, 2];
  var constMap = const {'k': 'v'};
  var spread = [...list, ...?extra];
  var withIf = [
    1,
    if (flag) 2 else 3,
    if (extra case [var single]) single,
    for (var i = 0; i < 3; i++) i * 2,
    for (final item in list) if (item.isEven) item,
  ];
  var nestedMap = {
    for (var entry in map.entries) entry.key: entry.value,
    if (flag) 'extra': 0,
  };
}
