proc describe(x: int): string =
  case x
  of 0: "zero"
  of 1..3: "small"
  else: "other"

try:
  echo describe(2)
except ValueError as err:
  echo err.msg
finally:
  discard
