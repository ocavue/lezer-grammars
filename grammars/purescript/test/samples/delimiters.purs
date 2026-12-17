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
