f xs = [case x of Just y -> y; Nothing -> 0 | x <- xs]
range n = [case n of True -> 1; False -> 2 .. 10]
steps n = [0, case n of Just k -> k; Nothing -> 1 ..]
pairs a = (case a of Just b -> b; Nothing -> 0, a)
nested xs = [case x of Just a -> case a of (y, _) -> y | x <- xs]
guarded n = case n of
  Just x | x > 0 -> x
         | otherwise -> 0
  Nothing -> 1
