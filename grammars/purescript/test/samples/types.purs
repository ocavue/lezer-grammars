module Store where

import Prelude hiding (show)
import Data.Array as A

newtype Key a = Key Int
derive newtype instance eqKey :: Eq (Key a)
class Lookup k v | k -> v where
  lookup :: k -> v

instance Lookup Int String where
  lookup _ = "item"

type Named r = { name :: String | r }
names :: forall r. Array (Named r) -> Array String
names = A.map _.name
