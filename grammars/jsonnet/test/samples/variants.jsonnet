[
  { [k]+: 1 for k in xs },
  { [k](x): x for k in xs },
  { [k](x):: x, [j]+::: 1 },
  { local a = 2, [k]: b, local b = a, for k in xs },
  f(), f(1,), f(x=1,), f(1, 2, x=3),
  super.x, super['x'], 'x' in super,
  (import 'a').x,
]
