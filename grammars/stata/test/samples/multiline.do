#delimit ;
di `"a
b"'; list x;
qui: di `"a `"b
c"' d"'; cap: list y;
noi: reg y L2.mpg ib2.race;
local a \$foo; list x;
#delimit cr
di 2
noi: list z
