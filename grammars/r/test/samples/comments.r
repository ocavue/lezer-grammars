# A comment
x <- 1 # trailing comment
#' roxygen comment
#' @param x a value
f <- function(x) {
  # inside
  x # after
}
s <- "# not a comment"
