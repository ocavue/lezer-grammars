namespace Inventory

structure Stock where
  apples : Nat
  pears : Nat
  deriving Repr

def Stock.total (s : Stock) : Nat :=
  s.apples + s.pears

/-- Add a delivery to the current stock. -/
def Stock.receive (s : Stock) (count : Nat) : Stock :=
  { s with apples := s.apples + count }

@[simp] theorem receive_zero (s : Stock) : s.receive 0 = s := by
  rfl

def report (s : Stock) : String :=
  if s.total == 0 then "empty"
  else s!"{s.total} pieces of fruit"

#eval report ((Stock.mk 2 3).receive 4)

end Inventory
