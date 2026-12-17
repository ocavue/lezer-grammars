module Render where

foreign import data Handle :: Type
foreign import close :: Handle -> Int

class Render a where
  render :: a -> String

instance Render String where
  render s = s
else instance Render a where
  render _ = "unknown"

describe value =
  -- Use the first matching instance.
  render value
