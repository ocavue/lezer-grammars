run input = do
  let choose x = case x of
        Just n -> do
          print n
          return (scale n)
        Nothing -> return 0
        where
          scale n = let k = 3 in n * k
  choose input

inline x = let { y = x + 1; z = y * y } in z
nested = do { x <- readLn; case x of { True -> print 1; False -> print 2 } }
