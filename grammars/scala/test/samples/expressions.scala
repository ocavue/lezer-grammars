object Expressions {
  val a = 1 + 2 * 3 - 4 / 5 % 6
  val b = x :: y :: Nil
  val c = xs :+ 4 ++ ys
  val d = f |> g <*> h
  val e = !flag && (p || q) & r ^ s | t
  val f2 = a <= b == (c != d)
  val g = xs map f filter (_ > 0)
  val h = -x + ~y
  val `type` = `val` + 1
  val i = list.foldLeft(0)(_ + _)
  val j = (a, b) => a + b
  val k = (x: Int, y: Int) => x * y
  val l: Int => Int = _ + 1
  val m = { case (k, v) => k -> v }: PartialFunction[(String, Int), (String, Int)]
  val n = new java.util.ArrayList[String]()
  val o = this.copy(x = 1, y = 2)
  val p = super.toString
  val q = Outer.this.value
  val r = arr(0) = 5
  val s = obj.method[Int](1)(2) { block }
  val t = xs.map(x => x * 2).filter { y =>
    y > 1
  }
  val u = foo(args: _*)
  val v = bar(rest*)
  val w = throw new Exception("boom")
  def ret(): Int = return 42
  val y = (x: @unchecked) match { case 1 => "one" }
  val z = x.asInstanceOf[Int].toString
  val longExpr = first
    .second
    .third
  val opChain = first
    + second
    - third
  count += 1
  buffer ++= other
}
