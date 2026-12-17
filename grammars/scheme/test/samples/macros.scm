(define-syntax twice
  (syntax-rules ()
    ((_ action) (begin action action))))
(twice (display "again"))
