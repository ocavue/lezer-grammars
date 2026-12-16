(define-read-only (modern)
  { a: 1, b: u2, c: { nested: true } })

(define-read-only (compact)
  {a:1,b:u2})

(define-read-only (trailing)
  { a: 1, })

(define-read-only (legacy)
  (tuple (a 1) (b u2) (c (tuple (inner "x")))))

(define-read-only (access)
  (get a (modern)))

(define-read-only (merged)
  (merge (modern) { d: 0x01 }))
