#!/usr/bin/env fennel
;; Macros and quoting
(import-macros {: defmodule} :my.macros)
(require-macros :other.macros)
(include :inlined)

(macro swap! [a b]
  "Swap the values of A and B."
  `(let [tmp# ,a]
     (set ,a ,b)
     (set ,b tmp#)))

(macros {:inc (fn [x] `(+ ,x 1))
         :dec (fn [x] `(- ,x 1))})

(macro with-logging [name ...]
  `(do (print ,(tostring name)) ,...))

(quote (a b c))
'sym
`(list ,x ,[1 2])
