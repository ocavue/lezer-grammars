class Marker a where
report x = do
	let a = x
	    b = a + 1
	-- Keep the statements aligned.
	-- A tab reaches the next stop.
        print b

check n
  | let twice = n + n, twice > 0 = Just twice
  | otherwise = Nothing
