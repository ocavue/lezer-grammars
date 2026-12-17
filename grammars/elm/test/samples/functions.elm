choose flag = if flag then (+) else (-)

squares = List.map (\n -> n ^ 2) [ 1, 2, 3 ]

positive x = let value = abs x in value > 0

compose = String.trim >> String.toUpper

select flag value =
    if flag then case value of ( n, _ ) -> n else 0

bounded = clamp -1 1 0

difference x = x - 1

enabled = Basics.True
