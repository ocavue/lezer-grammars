-module(data).
-export([run/1]).
-record(point, {x = 0 :: integer(), y = 0, label}).
-record(empty, {}).

run(Bin) ->
    L = [1, 2, 3],
    [H | T] = L,
    {} = {},
    Tuple = {ok, H, T, 'quoted atom', "str"},
    Map = #{a => 1, "b" => 2, {c} => [3]},
    Map2 = Map#{a := 10, d => 4},
    #{a := A} = Map2,
    P = #point{x = 1, y = 2},
    P2 = P#point{label = "p"},
    X = P2#point.x,
    Idx = #point.y,
    #point{x = PX, _ = '_'} = P,
    E = #empty{},
    N = (P#point.x)#point.y,
    <<A1:8, B1/binary>> = Bin,
    <<Size:16/big-unsigned-integer, Rest:Size/bytes, _/bits>> = Bin,
    Bin2 = <<"s"/utf8, 1, 2:4, 3:4/integer-unit:1, -1:8/signed>>,
    Bin3 = <<>>,
    Bin4 = << <<C>> || <<C>> <= Bin, C =/= 0 >>,
    Sq = [X1 * X1 || X1 <- L, X1 > 1],
    Pairs = [{X2, Y2} || X2 <- L, Y2 <- L, X2 < Y2],
    M2 = #{K => V * 2 || K := V <- Map},
    Strict = [Z || {ok, Z} <:- [{ok, 1}]],
    Zip = [{Q, W} || Q <- L && W <- L],
    {Tuple, A, X, Idx, PX, E, N, A1, B1, Rest, Bin2, Bin3, Bin4, Sq, Pairs, M2, Strict, Zip}.
