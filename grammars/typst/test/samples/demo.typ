#set page(paper: "a5")
#set text(size: 11pt)
#let readings = (12, 15, 18)
#let mean(xs) = xs.sum() / xs.len()

= Morning survey <survey>
We measured the *air temperature* at
three sites along the river.

== Readings
#for value in readings [
  - #value °C
]

== Calculation
$ mu = (sum_(i=1)^n x_i) / n $

#align(center)[
  Mean: *#mean(readings) °C*
]

See @survey for the sampling plan.
