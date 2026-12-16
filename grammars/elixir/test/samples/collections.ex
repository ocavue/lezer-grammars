[]
[1, 2, 3]
[a: 1, b: 2]
[1, 2, a: 3]
["a b": 1]
{}
{1, :two, "three"}
%{}
%{"key" => "value", 1 => 2}
%{a: 1, b: 2}
%{map | a: 2}
%{map | "a" => 2}
%User{}
%User{name: "Ann", age: 30}
%{user | name: "Bob"}
%__MODULE__{field: 1}
%_{} = struct
[
  1,
  2,
]
%{
  a: 1,
  b: %{
    c: [1, 2]
  }
}
