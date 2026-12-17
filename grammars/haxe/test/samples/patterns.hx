class Patterns {
  static function squares(n:Int) {
    return [for (i in 0...n) if (i % 2 == 0) i * i];
  }

  static function first(xs:Array<Int>) {
    return switch xs {
      case [x, _] if (x > 0): x;
      default: -1;
    }
  }
}
