universe u
inductive Packet (α : Type u) where
  | empty
  | data (value : α)

def unpack {α : Type u} (fallback : α) : Packet α → α
  | .empty => fallback
  | .data x => x
