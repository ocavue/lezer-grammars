#!/usr/bin/env hhvm
<?hh // strict
async function statements(vec<int> $items): Awaitable<void> {
  if ($a) {
    f();
  } else if ($b) g();
  else {
    h();
  }
  for ($i = 0, $n = 10; $i < $n; $i++, $n--) {
    continue;
  }
  foreach ($items as $item) echo $item, "\n";
  foreach (f($x as vec<_>) as $k => list($a, $b)) {}
  foreach ($stream await as $k => $v) {
    break;
  }
  while (true) {}
  do {
    $i++;
  } while ($i < 10);
  switch ($kind) {
    case Kind::A:
    case 'b':
      f();
      // FALLTHROUGH
    default:
      g();
  }
  match ($shape) {
    Circle => return 1;
    Pair(_, $x) => { return $x; }
    $n: int => f($n);
    _: string => g();
  }
  try {
    risky();
  } catch (\Foo\NotFound $e) {
    throw $e;
  } catch (Exception $_) {
  } finally {
    cleanup();
  }
  using $file = open('a');
  using (lock($a), $b = lock($b)) {
    work();
  }
  await using ($tx = await begin_async()) {
    commit();
  }
  concurrent {
    $a = await a_async();
    await b_async();
  }
  unset($items[0], $a);
  yield break;
  /* block comment */
}

function no_value(): void {
  return;
}
