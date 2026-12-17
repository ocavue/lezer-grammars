variable {P Q : Prop}

theorem flipPair : P ∧ Q → Q ∧ P := by
  intro h
  constructor
  · exact h.right
  · exact h.left

example (n : Nat) : n + 0 = n := by simp
