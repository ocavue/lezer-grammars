infixr 5 <+>, :*:
data Pair a b = a :*: b
x <+> y = x ++ "-" ++ y
(-->) a b = a <+> b -- join
label (a :*: b) = a --> b
step = map (+ 1) . filter (`mod` 2)
first = (1 :)
x = a --‽ b
y = a ‽ b -- regular comment
z = 1 + 2
