-module(expressions).
-export([run/2]).

run(X, Pid) ->
    A = X + 1 - 2 * 3 / 4,
    B = X div 2 rem 3,
    C = X band 16#FF bor 2#1010 bxor 8#17,
    D = X bsl 2 bsr 1,
    E = bnot X,
    F = not true and false or true xor false,
    G = X > 1 andalso X < 10 orelse X == 0,
    H = [1, 2] ++ [3] -- [2],
    I = {X == 1, X /= 2, X =:= 3, X =/= 4, X =< 5, X >= 6},
    Pid ! {self(), A},
    Pid ! hello ! world,
    J = catch throw(oops),
    K = -X + +X,
    {A, B, C, D, E, F, G, H, I, J, K},
    R = case X of
        0 -> zero;
        N when is_integer(N), N > 0 -> positive;
        {ok, _} = T -> T;
        _ -> other
    end,
    S = if
        X > 0 -> pos;
        true -> neg
    end,
    receive
        {msg, M} -> M;
        stop -> ok
    after 1000 ->
        timeout
    end,
    receive after 10 -> ok end,
    try lists:nth(1, X) of
        V -> V
    catch
        error:badarg -> bad;
        throw:Reason:Stack when is_list(Stack) -> {Reason, Stack};
        exit:_ -> exit;
        Other -> Other
    after
        io:format("done~n")
    end,
    try
        risky()
    catch
        _:_ -> ok
    end,
    begin
        R,
        S
    end,
    maybe
        {ok, P} ?= parse(X),
        {ok, Q} ?= check(P),
        Q
    else
        {error, Why} -> Why;
        _ -> unknown
    end,
    erlang:apply(?MODULE, run, [X, Pid]),
    (fun() -> ok end)().

risky() -> ok.
parse(X) -> {ok, X}.
check(X) -> {ok, X}.
