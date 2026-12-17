module Delimiters where

values = [ 1
, 2
]

point = { x: 1
, y: 2
}

wrapped = (
point.x
)

last = 3

nested = [
{ n: (
1
)
}
]

change r = r {
n = 1
}

typed = (
last :: Int
)

multiline r = r {
x =
  1
}

commented r = r {
-- keep this label
x = 1
}

both r = r {
{- first field -}
x =
  1
, y =
  2
}

done = 2

braces r = r {
text = "{"
, count = 1 -- (
}

deep r child = r {
child = child {
value = 1
}
}

local = (
let a = 1
in a :: Int
)

localFn = (
let first x _ = x
in first 1 2 :: Int
)
