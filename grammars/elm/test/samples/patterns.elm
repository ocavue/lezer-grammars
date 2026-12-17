type Tree a = Leaf a | Fork (Tree a) (Tree a)

first tree =
    case tree of
        Leaf value -> value
        Fork left _ -> first left

pair ( x, y ) { scale } =
    ( x * scale, y * scale )

tail items =
    case items of
        [] -> Nothing
        _ :: (rest as xs) -> Just xs
