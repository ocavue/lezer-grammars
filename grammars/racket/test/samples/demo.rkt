#lang racket/base

(require racket/port
         racket/list
         racket/string)

(provide frequent-words)

(define (words line)
  (regexp-match* #px"[[:alpha:]]+" (string-downcase line)))

(define (frequent-words lines #:minimum [minimum 2])
  (define counts (make-hash))
  (for* ([line (in-list lines)]
         [word (in-list (words line))])
    (hash-update! counts word add1 0))
  (sort
   (for/list ([(word count) (in-hash counts)]
              #:when (>= count minimum))
     (cons word count))
   > #:key cdr))

(module+ main
  (for ([entry (in-list (frequent-words (port->lines (current-input-port))))])
    (printf "~a: ~a\n" (car entry) (cdr entry))))
