add <- function(x, y = 2) {
  x + y
}
square <- function(x) x^2
f <- function(...) list(...)
g <- function(x, ...) {
  first <- ..1
  length(list(...))
}
compose <- \(f, g) \(x) f(g(x))
nums <- sapply(1:10, \(i) i * 2)
h <- function(a,
              b = c(1, 2),
              fun = mean) {
  fun(a) + b
}
noop <- function() NULL
(function(x) x + 1)(2)
helper = function(x) x * 2
reset <<- \(state) NULL
apply_fun(callback = function(x) x)
stats::sd(c(1, 2, 3))
