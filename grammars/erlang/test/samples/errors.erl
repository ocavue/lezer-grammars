-module(errors).
f(X) -> X +.
f(X) -> X + 1.
g(X) -> case X of 1 -> one.
g(X) -> case X of 1 -> one end.
h() -> [1, 2.
h() -> [1, 2].
i() -> {1, 2.
i() -> {1, 2}.
-spec j( -> ok.
-spec j() -> ok.
