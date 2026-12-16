let
  id = x: x;
  add = a: b: a + b;
  set = { a, b }: a + b;
  defaults = { a ? 1, b ? a + 1, ... }: b;
  empty = { }: 0;
  named = args@{ x, ... }: args.x;
  namedAfter = { y }@args: y;
  trailing = { a, b, }: a;
in
  add (id 1) (set { a = 2; b = 3; }) + defaults { } + named { x = 4; }
