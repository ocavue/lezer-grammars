Iterable<int> naturals(int n) sync* {
  var k = 0;
  while (k < n) yield k++;
}

Stream<int> countStream(int to) async* {
  for (int i = 1; i <= to; i++) {
    yield i;
  }
  yield* other();
}

Future<void> control() async {
  outer:
  for (var i = 0; i < 10; i++) {
    for (var j = 0; j < 10; j++) {
      if (j == 3) continue outer;
      if (i == 5) break outer;
    }
  }
  do {
    count--;
  } while (count > 0);
  try {
    risky();
  } on FormatException catch (e, stack) {
    print('$e $stack');
  } on TimeoutException {
    rethrow;
  } catch (e) {
    print(e);
  } finally {
    cleanup();
  }
  await for (final event in stream) {
    print(event);
  }
  switch (command) {
    case 'open':
    case 'close':
      run(command);
      break;
    default:
      throw ArgumentError(command);
  }
  assert(count >= 0, 'count is negative');
  if (a) {
    b();
  } else if (c) {
    d();
  } else {
    e();
  }
  {
    var scoped = 1;
  }
  int local(int x) => x + 1;
  void Function() callback = () {};
  late String lazy;
  const limit = 10;
  return;
}
