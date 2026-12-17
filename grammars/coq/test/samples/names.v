Definition lazy (x : nat) := x.
Check lazy 1.
Check lazy match true with true => 0 | false => 1 end.

Definition cbv := lazy.
Definition cbn := cbv.
Check cbn (cbv 2).
Definition beta := 3.
Check lazy beta.
Definition result := lazy match false with true => 0 | false => 1 end.
Eval lazy match in result.

Goal result = 1.
Proof.
  try cbv beta match zeta.
  cbv fix cofix iota.
  unfold result; cbv match.
  reflexivity.
Qed.
