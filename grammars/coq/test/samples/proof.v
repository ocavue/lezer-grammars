Ltac finish := assumption.
Goal forall P Q : Prop, P /\ Q -> Q /\ P.
Proof.
  intros P Q [p q]. split.
  1: { exact q. }
  { finish. }
Qed.
