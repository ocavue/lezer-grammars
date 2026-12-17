module Effects where

import Prelude

run action = do
  n <- action
  let next = n + 1
  pure (if next > 0 then next else 0)

pair a b = ado
  x <- a
  y <- b
  in { x, y }
