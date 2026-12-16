#!/usr/bin/env hy
(import collections [Counter])

(defn words [text]
  (.split (.lower text)))

(defn summarize [text limit]
  (setv counts (Counter (words text)))
  (return (.most-common counts limit)))

(defn report [text]
  (print "Most common words")
  (for [[word count] (summarize text 3)]
    (print f"{word}: {count}")))

(setv excerpt #[story[
The rain stopped.
The birds sang in the rain.
The sun came out.
]story])

(when __name__
  (report excerpt))
