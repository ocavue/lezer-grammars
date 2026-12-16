(define-trait vault-trait
  (
    (deposit (uint principal) (response bool uint))
    (withdraw (uint) (response uint uint))
    (get-info () (response { total: uint, owner: principal } uint))
    (get-names ((list 10 (string-utf8 20))) (response (optional (buff 32)) int))
  ))

(define-public (all-types
    (a int)
    (b uint)
    (c bool)
    (d principal)
    (e (buff 32))
    (f (string-ascii 10))
    (g (string-utf8 10))
    (h (optional uint))
    (i (response bool uint))
    (j (list 10 principal))
    (k { x: uint, y: (list 5 int) }))
  (ok true))

(define-public (nested (pairs (list 20 { key: (string-ascii 8), value: (optional int) })))
  (ok (len pairs)))

(define-map legacy-balances ((user principal) (token principal)) ((amount uint)))
(define-data-var legacy-pair (tuple (a uint) (b (optional int))) (tuple (a u1) (b none)))
