import haxe.ds.StringMap in Dict;

class Context<T=Int> {
  static function check(value:Dynamic) {
    var is = 1;
    trace(is);
    trace(1 is Int);
    trace('x' is String);
    trace(true is Bool);
    trace([1][0] is Int);
    var index = new Dict<Int>();
    if (value is String) index.set(value, is);
    var wide = 1i64;
    var scale = 1.e3;
    return [for (i in 0...is) scale * i];
  }
}
