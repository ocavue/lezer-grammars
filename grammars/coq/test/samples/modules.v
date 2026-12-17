From Corelib Require Import Init.Nat.
Section Bounds.
  Variable n : nat.
  Local Definition next := Nat.add n 1.
End Bounds.
Print next.
