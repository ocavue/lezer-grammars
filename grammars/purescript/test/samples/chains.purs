module Chains where

class C a
instance C Int
-- fallback
else instance C a

class D a
instance D Int
{- fallback -}
else instance D a

class E a
instance E Int else instance E a

class F a where
  test :: a -> Boolean

instance F Boolean where
  test b = if b then false else true

class G a
instance G Int
else{- fallback -} instance G a

class H a
instance H Int
else-- fallback
instance H a

class ReadField a where
  readField :: a -> Int

instance ReadField Boolean where
  readField _ = { instance: 1 }.instance
