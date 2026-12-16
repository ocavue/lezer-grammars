-module(types).
-export([f/1, g/2, h/0]).
-export_type([t/0, tree/1]).

-type t() :: atom() | {ok, term()} | {error, Reason :: string()}.
-type tree(T) :: leaf | {node, tree(T), T, tree(T)}.
-type byte_range() :: 0..255.
-type neg() :: -1 | -10..-1.
-type bits() :: <<>> | <<_:8>> | <<_:_*16>> | <<_:4, _:_*8>>.
-type fun1() :: fun() | fun((...) -> ok) | fun((integer(), atom()) -> [term()]).
-type map1() :: #{atom() => integer(), required := binary(), _ => any()}.
-type rec() :: #point{x :: integer()}.
-type lists() :: [] | [integer()] | [atom(), ...] | nonempty_list(t()).
-type remote() :: gen_server:server_ref() | ?MODULE:t().
-type big() :: 1 bsl 64.
-opaque handle() :: reference().
-nominal meter() :: float().
-type(old_style() :: ok).
-type(api_result()) :: {ok | x, iolist()}.

-callback init(Args :: term()) -> {ok, State :: term()} | {stop, Reason :: term()}.
-callback handle(term()) -> ok.

-spec f(T) -> T when T :: integer().
f(X) -> X.

-spec g(A, B) -> {A, B} when A :: atom(), B :: term();
       (integer(), integer()) -> integer().
g(A, B) when is_integer(A) -> A + B;
g(A, B) -> {A, B}.

-spec types:h() -> ok.
h() -> ok.

-spec(old() -> ok).
-spec ?MODULE:macro_name() -> ok.
old() -> ok.
macro_name() -> ok.
