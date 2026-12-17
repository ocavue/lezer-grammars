clip[x_?NumericQ, top_:1] := Min[x, top] /; top > 0
join[head__, tail___String] := {head, tail}
Cases[data, n : (_Integer | _Real) :> n^2]
scale[a_. x_] := {a, x}
