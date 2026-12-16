lookupAll k xs = [v | (key, v) <- xs, key == k]
count xs = [0, 2 .. length xs]
rename p@Score { points = n }
  | n > 0 = p { player = "top" }
  | otherwise = p
apply ~(x, y) = (\f -> f x y) max
