(define-constant ERR_UNAUTHORIZED (err u401))
(define-data-var counter uint u0)
(define-data-var owner principal tx-sender)
(define-map names principal (string-ascii 32))
(define-map scores { player: principal, round: uint } { points: int, done: bool })
(define-fungible-token token)
(define-fungible-token capped u100)
(define-non-fungible-token nft uint)
(define-non-fungible-token badge { id: uint, kind: (string-ascii 8) })

(define-private (helper)
  (var-get counter))

(define-public (increment)
  (begin
    (var-set counter (+ (var-get counter) u1))
    (ok (var-get counter))))

(define-read-only (get-name (who principal))
  (map-get? names who))

(define-public (set-name! (name (string-ascii 32)))
  (ok (map-set names tx-sender name)))

(define-read-only (is-owner?)
  (is-eq tx-sender (var-get owner)))
