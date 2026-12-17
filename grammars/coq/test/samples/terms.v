Definition twice {α : Type} (f : α -> α) :=
  fun x => let x' := f x in f x'.
Check @twice.
Compute twice S 4.
Check (if true then 1 else 0).
