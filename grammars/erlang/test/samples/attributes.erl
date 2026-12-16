-module(attributes).
-export([f/1, g/0]).
-export_type([t/0]).
-import(lists, [map/2, foldl/3]).
-include("records.hrl").
-include_lib("kernel/include/file.hrl").
-behaviour(gen_server).
-behavior(supervisor).
-on_load(init/0).
-compile([export_all, nowarn_export_all]).
-compile({inline, [f/1]}).
-dialyzer({nowarn_function, f/1}).
-vsn("1.0.0").
-author('jane@example.com').
-file("attributes.erl", 1).
-nifs([f/1]).
-moduledoc """
Module documentation.

  Indented line with "quotes".
""".
-doc """
Returns `X`.
""".
-doc #{since => <<"1.0">>}.
-doc false.
-custom_attribute({any, term, [1, 2]}).

-ifdef(TEST).
-include_lib("eunit/include/eunit.hrl").
-else.
-define(debug(X), ok).
-endif.

-ifndef(LOG).
-define(LOG(Fmt, Args), io:format(Fmt, Args)).
-endif.

-if(?OTP_RELEASE >= 27).
-define(HAS_JSON, true).
-elif(?OTP_RELEASE >= 25).
-define(HAS_JSON, false).
-else.
-undef(HAS_JSON).
-endif.

f(X) -> X.
g() -> ok.
init() -> ok.
