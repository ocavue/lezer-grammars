<?hh
function lambdas(): void {
  $short = $x ==> $x + 1;
  $curried = $x ==> $y ==> $z ==> $x + $y + $z;
  $typed = (int $x, ?string $y = null)[io]: vec<int> ==> vec[$x];
  $shaped = (shape('a' => int) $s): shape('a' => int, ...) ==> $s;
  $function = ($f): (function(int): string) ==> $f;
  $empty = () ==> {};
  $block = ($x) ==> {
    return $x;
  };
  $async = async $x ==> await f($x);
  $asyncTyped = async (int $x): Awaitable<int> ==> await f($x);
  $attributed = <<__Memoize>> async () ==> 1;
  $variadic = (inout $a, ...$rest) ==> count($rest);
  $generic = function<T>(T $x): T ==> $x;
  $closure = function(int $x): int use ($short, $this) {
    return $short($x);
  };
  $later = async {
    await f();
    return 1;
  };
  $grouped = ($a) + ($b);
  $ternary = $a ? ($b) : ($c ==> $d);
  $either = $a ? ($b) : ($c) ==> $d;
  $named = $a ? (A::B) : (int $c): int ==> $c;
  $tupled = ($x): (int, (function(named int $y): int)) ==> tuple($x, $f);
  $cond = $a ? ($b) : $c;
}
