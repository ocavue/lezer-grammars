set lists

a := "a"
b := 'b' + a
c := a + b + "c"
path := "/usr" / "local" / "bin"
root := / "etc"
joined := a ++ b
cond := if a == "a" { "yes" } else { "no" }
nested := if a != b { "x" } else if a =~ 'a.*' { "y" } else { "z" }
logic := a || b
both := a && b
negated := !""
grouped := (a + b) / c
called := uppercase(a)
many := replace(a, "a", "b")
trailing := join(a, b, c,)
listed := ["a", "b"]
empty := []
multiline := join(
  a,
  b,
)
os_name := os()
asserted := assert(a == "a", "a must be a")

double(x, y) := x + y
usage := double("a", "b")
