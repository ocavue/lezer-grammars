scaleBy = function(a) function(x) a * x;
function size(p) = assert(p != undef) echo(p) p[0].x;
v = let (f = scaleBy(2)) f(3);
