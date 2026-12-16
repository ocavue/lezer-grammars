-module(macros).
-export([run/1]).

-define(TIMEOUT, 5000).
-define(SQUARE(X), (X) * (X)).
-define(STR(X), ??X).
-define(IS_POS(X), is_integer(X) andalso X > 0).
-define(TYPE, integer() | atom()).
-define(CASE(V), case V of ok -> 1; _ -> 0 end).
-define(SEP, ;).
-define(FIELD(R), R#rec.field).
-define(EMPTY, ).
-define('Quoted', 1).
-define(F(A, B), fun(A) -> {A, B} end).

run(X) when ?IS_POS(X) ->
    Mod = ?MODULE,
    Line = ?LINE,
    Name = ?FUNCTION_NAME,
    Arity = ?FUNCTION_ARITY,
    Sq = ?SQUARE(X + 1),
    S = ?STR(X + 1),
    Msg = "prefix: " ?MODULE_STRING " suffix",
    R = ?MODULE:run(1),
    T = ?TIMEOUT * 2,
    {Mod, Line, Name, Arity, Sq, S, Msg, R, T, ?'Quoted'}.
