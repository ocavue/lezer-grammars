;; A simple fungible token with an allowance map
(impl-trait 'SP3FBR2AGK5H9QBDH3EEN6DF8EK8JY7RX8QJ5SVTE.sip-010-trait-ft-standard.sip-010-trait)

(define-fungible-token clarity-coin u1000000)

(define-constant contract-owner tx-sender)
(define-constant err-owner-only (err u100))
(define-constant err-not-enough (err u101))

(define-data-var token-uri (optional (string-utf8 256)) none)
(define-map allowances { owner: principal, spender: principal } uint)

(define-read-only (get-balance (who principal))
  (ok (ft-get-balance clarity-coin who)))

(define-read-only (get-allowance (owner principal) (spender principal))
  (default-to u0 (map-get? allowances { owner: owner, spender: spender })))

(define-public (transfer (amount uint) (sender principal) (recipient principal) (memo (optional (buff 34))))
  (begin
    (asserts! (is-eq tx-sender sender) err-owner-only)
    (try! (ft-transfer? clarity-coin amount sender recipient))
    (match memo to-print (print to-print) 0x)
    (ok true)))

(define-public (approve (spender principal) (amount uint))
  (let ((key { owner: tx-sender, spender: spender }))
    (map-set allowances key amount)
    (ok true)))

(define-public (mint (amount uint) (recipient principal))
  (begin
    (asserts! (is-eq contract-caller contract-owner) err-owner-only)
    (if (> amount u0)
      (ft-mint? clarity-coin amount recipient)
      err-not-enough)))

(define-private (sum-list (values (list 10 int)))
  (fold + values 0))

(define-read-only (describe)
  { name: "Clarity Coin", greeting: u"Hello \u{1F600}", height: block-height, decimals: u6, burn: burn-block-height })
