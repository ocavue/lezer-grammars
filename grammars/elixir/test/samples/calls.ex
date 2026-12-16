foo()
foo(1, 2)
foo 1, 2
IO.puts "hi"
IO.puts("hi")
Enum.map(list, fn x -> x * 2 end)
Enum.map(list, &(&1 + 1))
Enum.reduce(list, 0, &+/2)
&Mod.fun/2
&fun/1
fun.(1, 2)
map.key
map[:key]
foo [1, 2]
foo -1
a - 1
a -1
raise ArgumentError, "bad"
assert foo(1) == 2
assert_receive {:ok, _}
foo bar baz
foo a: 1, b: 2
foo(a, b: 1, c: 2)
String.trim(name)
x
|> foo()
|> bar(1)
quote do
  unquote(x) + 1
end
test "works", %{conn: conn} do
  assert conn
end
&not/1
Enum.reduce(list, &and/2)
&or/2
