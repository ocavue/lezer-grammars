# Summarise a data set with base R and the native pipe
library(stats)

#' Compute summary statistics
#' @param x a numeric vector
summarise <- function(x, na.rm = TRUE, ...) {
  if (!is.numeric(x)) {
    stop("`x` must be numeric")
  } else if (length(x) == 0L) {
    return(NULL)
  }
  list(
    mean = mean(x, na.rm = na.rm),
    sd = stats::sd(x, na.rm = na.rm),
    range = range(x, na.rm = na.rm, ...)
  )
}

scores <- c(alice = 91.5, bob = 78, carol = NA, dave = 1e2)
passed <- names(scores)[!is.na(scores) & scores >= 80]

for (name in passed) {
  cat(sprintf("%s passed with %.1f\n", name, scores[[name]]))
}

squares <- vapply(1:10, \(i) i^2, numeric(1))
odd <- squares[squares %% 2 == 1]

model <- lm(mpg ~ wt + hp, data = mtcars)
coefs <- model |>
  coef() |>
  round(digits = 3)

path <- r"(C:\Users\data\scores.csv)"
config <- list(retries = 3L, verbose = FALSE, scale = 0x1p3)
config$retries -> attempts

i <- 0
repeat {
  i <- i + 1
  if (i >= attempts) break
}
