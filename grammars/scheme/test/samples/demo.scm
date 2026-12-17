(import (scheme base) (scheme write))

; Count sightings in the order each bird appeared.
(define (tally birds)
  (let loop ((rest birds) (counts '()))
    (if (null? rest)
        (reverse counts)
        (let* ((bird (car rest))
               (entry (assq bird counts)))
          (if entry
              (begin
                (set-cdr! entry (+ 1 (cdr entry)))
                (loop (cdr rest) counts))
              (loop (cdr rest)
                    (cons (cons bird 1) counts)))))))

(define (print-count entry)
  (display (car entry))
  (display ": ")
  (write (cdr entry))
  (newline))

(define morning '(robin finch robin wren finch))
(for-each print-count (tally morning))
