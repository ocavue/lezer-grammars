Goal forall n : nat, (match n with O => true | S _ => false end) = true -> n = O.
Proof.
  intros n H. destruct n.
  - reflexivity.
  - cbv match in H. discriminate.
Qed.
