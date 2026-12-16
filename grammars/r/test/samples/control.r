if (x > 0) "positive" else "non-positive"
if (x > 0) {
  print("positive")
} else if (x < 0) {
  print("negative")
} else {
  print("zero")
}
check <- function(x) {
  if (is.null(x))
    return(NULL)
  if (x)
    "yes"
  else
    "no"
}
for (i in seq_len(10)) {
  if (i %% 2 == 0) next
  if (i > 7) break
  print(i)
}
while (n > 0) n <- n - 1
repeat {
  n <- n + 1
  if (n >= 5) break
}
y <- if (flag) 1 else 2
