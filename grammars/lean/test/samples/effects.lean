import Std

def printAll (xs : Array Nat) : IO Unit := do
  for x in xs do
    IO.println x

#eval printAll #[1, 2]
