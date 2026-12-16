(ns app.inventory
  "Tracks stock levels for a small shop."
  (:require [clojure.string :as str]
            [clojure.set :refer [union]])
  (:import (java.time Instant)))

(def ^:private default-stock {:apples 12, :pears 0})

(defonce state (atom default-stock))

(defn restock
  "Adds `n` items of `fruit` to the stock."
  [fruit n]
  {:pre [(keyword? fruit) (pos-int? n)]}
  (swap! state update fruit (fnil + 0) n))

(defn- out-of-stock []
  (->> @state
       (filter (fn [[_ n]] (zero? n)))
       (map key)
       (into #{})))

(defmacro with-logging [& body]
  `(let [start# (System/nanoTime)]
     (try ~@body
          (finally (println "took" (- (System/nanoTime) start#) "ns")))))

(defn report []
  (let [names (map name (keys @state))]
    (cond
      (empty? names) nil
      :else (str/join ", " names))))

(comment
  (restock :pears 5)
  #_(reset! state {})
  (re-find #"\d+" "pears: 42")
  [\a \newline 1/2 3.14 0xFF 2r1010 42N 1.5M ##Inf]
  (mapv #(* % %2) [1 2] [3 4])
  #inst "2026-01-01T00:00:00Z"
  (Instant/now))
