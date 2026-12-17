<?hh
$x = ;
$ok = 1;
$y = vec[1, 2;
$ok = 2;
if ($a {
  f();
}
$ok = "fine";
$z = (1 + );
$ok = 3;

class Broken {
  public int = 3;
  public int $fine = 3;
  function () {}
  public function ok(): void {}
}

function missing(int $a, : void {
  return 1;
}
function ok(): int {
  return 2;
}

type Bad = vec<int;
type Good = vec<int>;
$s = "open {$x";
$ok = "closed";
