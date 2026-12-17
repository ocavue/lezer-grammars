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
