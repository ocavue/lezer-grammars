record Pair {
  type elt;
  var left, right: elt;
  proc ref swap() { left <=> right; }
}
proc twice(x: ?t): t where isNumericType(t) do return x + x;
class Box { var value: int; }
var handle: owned Box? = new owned Box(3);
writeln(handle!.value);
