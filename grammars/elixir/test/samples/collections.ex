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
[a: if x do 1 else 2 end]
%{status: case code do 200 -> :ok end}
assign(socket,
  page:
    case params do
      %{"page" => page} -> page
      _ -> 1
    end
)
