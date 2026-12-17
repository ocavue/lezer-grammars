choose(X, Y) :- (X =.. [f,A] -> Y is A mod 2 ; Y = -1).
same(X,Y) :- X =:= Y, X \== z.
a :- X = (b :- c).
