Module Counters.

Inductive counter : Type :=
| zero
| tick (previous : counter).

Fixpoint total (c : counter) : nat :=
  match c with
  | zero => 0
  | tick rest => S (total rest)
  end.

Fixpoint double (c : counter) : counter :=
  match c with
  | zero => zero
  | tick rest => tick (tick (double rest))
  end.

Lemma total_double : forall c, total (double c) = total c + total c.
Proof.
  intro c. induction c as [|rest IH].
  - reflexivity.
  - simpl. rewrite IH.
    rewrite <- plus_n_Sm. reflexivity.
Qed.

End Counters.
