'a '(1 2) `b `(c ~d ~@e) ~'f
@atom @(future 1)
#'clojure.core/map #'x
#(+ % %2 %&) #(do %1) #()
#?(:clj Double/NaN :cljs js/NaN :default nil)
[1 #?@(:clj [2 3] :cljs [4])]
(ns app.core
  (:require #?(:clj [clojure.java.io :as io]
               :cljs [goog.string :as gstr])))
#inst "2020-01-01" #uuid "00000000-0000-0000-0000-000000000000"
#js {:a 1} #js [1 2] #my.ns/tag [1 2]
#=(+ 1 2)
