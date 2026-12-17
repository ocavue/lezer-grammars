module Operators where
import Prelude
infixr 5 append as +++
apply ∷ ∀ a. (a → a) → a → a
apply f = \x -> f x
choose n
  | n == 0 = false
  | otherwise = true
