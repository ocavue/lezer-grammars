(if (< x 0) :negative
    (= x 0) :zero
    :positive)

(when debug? (print "debug"))

(do (print 1) (print 2))

(each [k v (pairs t)]
  (print k v))

(for [i 1 10 2]
  (print i))

(while (< i 10)
  (set i (+ i 1)))

(case [1 2]
  [a b] (+ a b)
  _ nil)

(match-try (io.open path)
  f (f:read :a)
  (catch _ nil))

(-> x (+ 1) (* 2))
(->> xs (icollect [_ v (ipairs $)] v))
(-?> t (. :a) (. :b))
(-?>> t (. :a))

(fcollect [i 1 5] (* i i))
(faccumulate [s 0 i 1 5] (+ s i))

(with-open [f (io.open "file.txt")]
  (f:read :a))

(and a (or b (not c)))
(tset t :key :value)
(comment this is (ignored) entirely)
(lua "return 1 + 1")
(eval-compiler (print "compile time"))
