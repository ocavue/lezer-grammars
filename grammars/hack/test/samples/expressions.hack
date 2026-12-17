<?hh
<<__EntryPoint>>
function expressions(): void {
  $numbers = vec[0, 42, 0x1F, 0b1010, 0755, 1.5, .5, 2., 1e10, 2.5E-3];
  $math = -$a ** 2 + $b * ($c - 1) / 3 % 4 . 'x';
  $bits = ~$a & $b | $c ^ $d << 2 >> 1;
  $logic = !$a && $b || $c !== $d && $e <= 3 && $f <=> $g;
  $less = $a < $b && $c > $d;
  $less = A < B;
  $pick = $a ? $b : ($c ?: $d ?? null);
  $total += 1; $total -= 1; $total .= 'a'; $total ??= 3; $total <<= 2; $total **= 2;
  $i++; --$j;
  $value |> f($$) |> g($$, 1) |?> $$->h();
  $name = $object?->child->name ?? Foo::$static;
  $const = Foo::BAR . static::BAZ . parent::class . \A\B\c::D;
  $call = Foo::create<int, vec<string>>(1)->run(...$args);
  $pointer = \HH\Lib\Str\length<>;
  $size = f<T>($x) > 1;
  $obj = new Foo<int>($a, inout $b, size = 1);
  $obj = new $class();
  $obj = new static($a)->b;
  $cast = (int)$x + (string)f($y) . (float)'1';
  $check = $x is ?int || $y as vec<_> && $z ?as shape('a' => int, ...);
  $list = dict['a' => 1, 'b' => vec[2], 'c' => keyset[1, 2]];
  $typed = vec<int>[1, 2];
  $legacy = Map {'a' => 1, 'b' => Vector<int> {1, 2}};
  $constants = vec[FOO, \BAR, Set {BAZ}, __DIR__];
  $tuple = tuple(1, 'two', optional 3);
  $shape = shape('a' => 1, Foo::KEY => 2, $punned, ...$rest);
  list($a, , list($b, $_)) = $tuple;
  shape('a' => $a, ?'b' => $b, ...) = $shape;
  $label = #Admin;
  $member = Role#Admin;
  $x[] = $y['k'][0];
  $copy = clone $x->y;
  $dynamic = $obj->$prop->{$name . 'x'};
  $$ref = @risky() as nonnull;
  $sql = re"/^a+$/i" . name'text';
  $tree = Js`$x + ${$y} * 2`;
  $block = Js`{ $x = 1; return ${f(2)}; }`;
  $has = isset($a['b']) && nameof Foo;
  print 'done';
  yield $k => $v;
  $sent = yield 1;
  if (!$x = next_value()) exit(1);
}
