;; A small inventory module
(local {: insert : concat} table)

(local inventory {:apples 3 :pears 0 :plums 12})
(var total-count 0)

(fn stock [item]
  "Return the stock count for ITEM, or 0."
  (or (. inventory item) 0))

(fn add! [item n]
  (tset inventory item (+ (stock item) n))
  (set total-count (+ total-count n)))

(λ describe [item ?note]
  (.. item ": " (stock item) (if ?note (.. " (" ?note ")") "")))

(local in-stock
  (icollect [name count (pairs inventory)]
    (when (> count 0) name)))

(local doubled (collect [k v (pairs inventory)] k (* v 2)))

(fn sum [...]
  (accumulate [acc 0 _ n (ipairs [...])]
    (+ acc n)))

(let [names (doto [] (insert "kiwi") (insert "fig"))
      label (-> names (concat ", ") (string.upper))]
  (print label (sum 1 2.5 -3 0xFF 1e3 1_000)))

(match (stock :pears)
  0 (print "Out of pears!\n")
  n (print (string.format "%d pears" n)))

(each [_ f (ipairs [#(+ $1 $2) #(* $ 2)])]
  (print (f 2 3)))

(macro unless [cond ...]
  `(when (not ,cond) ,...))

(unless (= nil true) (io.write "done\t" (tostring false) "\n"))

{: stock : add! : describe : in-stock : doubled}
