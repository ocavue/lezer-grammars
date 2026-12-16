;; Integers
(define-constant a 1)
(define-constant b -5)
(define-constant c u10)
(define-constant d 170141183460469231731687303715884105727)

;; Strings
(define-constant s1 "plain")
(define-constant s2 "quote \" backslash \\ newline \n tab \t")
(define-constant s3 u"utf8 \u{1F600} text")
(define-constant s4 "")

;; Buffers
(define-constant buf1 0x00ff)
(define-constant buf2 0x)
(define-constant buf3 0xDEADbeef)

;; Principals
(define-constant p1 'SP2J6ZY48GV1EZ5V2V5RB9MP66SW86PYKKNRV9EJ7)
(define-constant p2 'SP2J6ZY48GV1EZ5V2V5RB9MP66SW86PYKKNRV9EJ7.my-contract)
(define-constant p3 .local-contract)
(define-constant p4 'ST000000000000000000002AMW42H.pox-4)

;; Atoms
(define-constant t true)
(define-constant f false)
(define-constant n none)

;; Keywords
(define-read-only (context)
  (list tx-sender contract-caller block-height burn-block-height stx-liquid-supply))
