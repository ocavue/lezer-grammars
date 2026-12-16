(defreader twice
  (setv x (.parse-one-form &reader))
  `(+ ~x ~x))
#twice 21
