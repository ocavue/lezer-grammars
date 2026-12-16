(define-data-var balance uint u0)

(define-public (withdraw (amount uint))
  (let
    (
      (current (var-get balance))
      (sender tx-sender)
    )
    (asserts! (>= current amount) (err u1))
    (var-set balance (- current amount))
    (unwrap! (stx-transfer? amount (as-contract tx-sender) sender) (err u2))
    (ok amount)))

(define-read-only (pick (value (optional uint)))
  (match value
    inner (some inner)
    none))

(define-read-only (check (result (response uint uint)))
  (match result
    ok-value (ok ok-value)
    err-value (err err-value)))

(define-read-only (safe (value (optional uint)))
  (unwrap-panic value))

(define-public (chain)
  (begin
    (try! (withdraw u1))
    (if (and true (not false)) (ok u1) (err u0))))

(define-read-only (math (x int))
  (* (+ x 1) (- x 2) (/ x 3) (mod x 4) (pow x 2)))

(define-read-only (cmp (x uint))
  (or (< x u1) (<= x u2) (> x u3) (>= x u4)))
