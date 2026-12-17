digits([D|Ds]) --> [D], { D >= 48, D =< 57 }, !, digits(Ds).
digits([]) --> [].
