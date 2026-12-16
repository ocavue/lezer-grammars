% Single comment
%% Double comment
%%% Triple comment
-module(literals).
-export([all/0]).

all() ->
    Ints = [0, 42, 1_000_000, 16#FF, 16#ff_ff, 2#1010, 36#Zz, -7],
    Floats = [1.0, 3.14, 1.0e3, 2.5E-10, 1_0.0_1],
    Chars = [$a, $\n, $\t, $\\, $\", $', $ , $\101, $\x41, $\x{1F600}, $\^A, $%],
    Atoms = [ok, error, 'quoted atom', 'with\nescape', node@host, a_b@c],
    Vars = [_, _Ignored],
    Strings = ["plain", "tab\tnew\nline", "quote\"inside", "% not a comment",
               "multi"
               "part", "octal\101 hex\x41 \x{263A} ctrl\^G"],
    Multi = "line one
line two",
    Triple = """
        Triple quoted
          keeps "quotes" and \n as is
        """,
    Sigils = [~"sigil string", ~b"binary", ~s"""
        triple sigil
        """, ~B[verbatim \n], ~(parens), ~{braces}],
    {Ints, Floats, Chars, Atoms, Vars, Strings, Multi, Triple, Sigils}.
