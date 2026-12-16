type Table a = [(String, a)]
newtype Key = Key { unKey :: String } deriving (Eq, Ord)
class Eq a => Named a where
  name :: a -> String
instance Named Key where
  name = unKey
default (Integer, Double)
foreign import ccall safe "sqrt" root :: Double -> Double
