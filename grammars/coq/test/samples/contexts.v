#[local] Definition sample := 1.
Definition lazymatch := 0.
Check lazymatch.
Definition multimatch := lazymatch.
Check multimatch.
Check Set.
Definition U := Set.
Set Printing All.
Unset Printing All.

Goal True.
Proof.
  cbv match.
  cbv beta match zeta.
  lazy delta [sample] match.
  cbv delta -[sample] match.
  lazymatch goal with
  | |- True => exact I
  end.
Qed.
