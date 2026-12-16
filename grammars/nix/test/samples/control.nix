let
  inherit (builtins) length;
  xs = [ 1 2 3 ];
in
assert length xs > 0;
with pkgs;
if length xs == 3 then
  let y = 1; in y
else if xs == [ ] then
  null
else
  throw "unexpected"
