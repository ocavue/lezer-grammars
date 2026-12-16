%%% A small key-value store.
-module(kv_store).
-moduledoc """
A key-value store backed by a process.
""".
-behaviour(gen_server).

-export([start_link/0, put/2, get/1]).
-export([init/1, handle_call/3, handle_cast/2]).

-define(SERVER, ?MODULE).
-record(state, {data = #{} :: #{term() => term()}, hits = 0 :: non_neg_integer()}).

-type key() :: atom() | binary().

-spec start_link() -> {ok, pid()} | {error, term()}.
start_link() ->
    gen_server:start_link({local, ?SERVER}, ?MODULE, [], []).

-doc "Stores `Value` under `Key`.".
put(Key, Value) when is_atom(Key); is_binary(Key) ->
    gen_server:call(?SERVER, {put, Key, Value}).

-spec get(key()) -> {ok, term()} | not_found.
get(Key) ->
    gen_server:call(?SERVER, {get, Key}).

init([]) ->
    {ok, #state{}}.

handle_call({put, Key, Value}, _From, #state{data = Data} = State) ->
    {reply, ok, State#state{data = Data#{Key => Value}}};
handle_call({get, Key}, _From, State) ->
    case maps:find(Key, State#state.data) of
        {ok, Value} -> {reply, {ok, Value}, State#state{hits = State#state.hits + 1}};
        error -> {reply, not_found, State}
    end.

handle_cast(_Msg, State) ->
    {noreply, State}.
