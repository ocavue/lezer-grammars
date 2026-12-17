/- outer /- nested -/ tail -/
def «if» (x₁ : Nat) := x₁ + 1
def twice' := fun n => «if» («if» n)
#check List.map -- qualified
def café := (⟨1, 2⟩ : Nat × Nat)
def ϕ := 1
def xⱼ := 1
