type Pair[T] = tuple[left, right: T]

func `+`*[T](a, b: Pair[T]): Pair[T] {.inline.} =
  (a.left + b.left, a.right + b.right)

iterator steps(n: int): int =
  for i in 0 ..< n:
    yield i

template twice(body: untyped) =
  body
  body

twice:
  for i in steps(2):
    echo i
