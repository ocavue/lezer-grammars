-module(functions).
-export([fact/1, sign/1, classify/1, apply_all/2]).

fact(0) -> 1;
fact(N) when N > 0 -> N * fact(N - 1).

sign(X) when X > 0 -> positive;
sign(X) when X < 0; X =:= -0.0 -> negative;
sign(_) -> zero.

classify(X) when is_integer(X), X >= 0, X =< 255; is_float(X) ->
    byte_or_float;
classify(_Other) ->
    other.

apply_all(Funs, X) ->
    F1 = fun erlang:abs/1,
    F2 = fun fact/1,
    F3 = fun(Y) -> Y + 1 end,
    F4 = fun (A, B) when A > B -> A; (_, B) -> B end,
    Fact = fun Self(0) -> 1; Self(N) -> N * Self(N - 1) end,
    M = lists,
    F5 = fun M:reverse/1,
    [F(X) || F <- [F1, F2, F3 | Funs]] ++ [F4(1, 2), Fact(5), F5([1, 2])].

'quoted name'(X) -> X.
