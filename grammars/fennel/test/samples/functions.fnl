(fn add [a b] (+ a b))

(fn greet [name]
  "Greet NAME on standard output."
  (print (.. "Hello, " name)))

(fn only-string [] "not a docstring")

(fn [x] (* x x))

(lambda checked [a ?b]
  "Arguments are checked."
  (values a ?b))

(λ short [x] x)

(fn mod.helper [x] x)

(fn obj.method [self] self.value)

(local f #(+ $1 $2 $3))
(local g #$)
(local h #[$1 $...])
(local k #{:a $1})
(local varargs #(select :# $...))

(fn many [...]
  (let [t [...]
        n (select :# ...)]
    (values n (table.unpack t))))

(global exported (fn [] :value))
(var counter 0)
(set counter (+ counter 1))
(local (ok err) (pcall many 1 2))
(local [a b & rest] [1 2 3 4])
(local {:x x :y y &as all} {:x 1 :y 2})

(partial add 1)
(pick-values 1 (many 1 2))
