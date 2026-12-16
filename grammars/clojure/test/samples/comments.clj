#!/usr/bin/env bb
; one semicolon
;; two
;;; three
(println "hi") ; trailing
#_(ignored form)
#_ #_ first second
[1 #_2 3]
(f #_x)
#_:kw #_"str" #_[a b] :kept
(comment
  (do-something))
