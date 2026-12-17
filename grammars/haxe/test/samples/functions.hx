class Functions {
  static function apply<T>(xs:Array<T>, f:T->T):Array<T> {
    return xs.map(f);
  }

  static function double() return apply([1, 2], x -> x * 2);
}
