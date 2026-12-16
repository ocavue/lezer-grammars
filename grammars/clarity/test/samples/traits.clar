(use-trait ft-trait 'SP3FBR2AGK5H9QBDH3EEN6DF8EK8JY7RX8QJ5SVTE.sip-010-trait-ft-standard.sip-010-trait)
(use-trait local-trait .my-traits.local-trait)
(impl-trait .my-traits.local-trait)

(define-public (send (token <ft-trait>) (amount uint) (to principal))
  (contract-call? token transfer amount tx-sender to none))

(define-public (call-static)
  (contract-call? .other-contract do-something u1))

(define-public (many (tokens (list 5 <ft-trait>)))
  (ok (len tokens)))
