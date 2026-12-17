% Walking times in minutes
edge(port, park, 8).
edge(park, museum, 5).
edge(port, market, 4).
edge(market, museum, 6).
edge(museum, park, 5).

route(From, To, Path, Time) :-
    walk(From, To, [From], Path, Time).

walk(End, End, Seen, Path, 0) :-
    reverse(Seen, Path).
walk(Here, End, Seen, Path, Time) :-
    edge(Here, Next, Cost),
    \+ member(Next, Seen),
    walk(Next, End, [Next|Seen], Path, Rest),
    Time is Rest + Cost.

fastest(A, B, Path, Time) :-
    setof(T-P, route(A, B, P, T), [Time-Path|_]).
