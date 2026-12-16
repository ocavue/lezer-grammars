val a = "plain"
val b = "escape \n \t \" \\ \$ \u0041"
val c = "name: $name, size: ${list.size + 1}"
val d = "nested ${if (ok) "yes" else "no ${x}"}"
val e = """
    raw ${value} and $name
    no \n escape here
    """.trimIndent()
val f = """quote "inside" and "" two"""
val g = """ends with quotes """"
val h = 'a'
val i = '\n'
val j = '\u00E9'
val k = "$`backtick`"
val l = "price: $"
val m = ""
