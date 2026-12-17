class Label (α : Type) where
  label : α → String

instance : Label Bool where
  label b := if b then "yes" else "no"

#eval Label.label true
#check ∀ x : Nat, x = x
