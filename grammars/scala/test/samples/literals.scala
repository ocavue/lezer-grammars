object Literals {
  val ints = List(0, 42, 1_000_000, 0xFF, 0x7fff_ffffL, 123L, 0b1010)
  val floats = List(1.5, 1.5f, 1e3, 1e3d, 2.5E-3F, .5, 3d)
  val chars = List('a', '\n', '\'', '\\', '\u0041')
  val symbol = 'sym
  val plain = "hello \"world\"\t\u00e9"
  val multi = """line one
    |line "two"
    |line three""".stripMargin
  val interp = s"name: $name, age: ${person.age + 1}, cost: $$5"
  val formatted = f"$pi%.2f and ${x * 2}%5d"
  val raw = raw"C:\path\$file"
  val multiInterp = s"""
    |Hello ${user.name}
    |  total = ${items.map(_.price).sum}
    |""".stripMargin
  val custom = sql"select * from users where id = $id"
  val doc = xml"<a href=$link>text</a>"
  val nested = s"outer ${s"inner $x"} done"
  val empty = ""
  val unit = ()
  val bools = (true, false, null)
}
