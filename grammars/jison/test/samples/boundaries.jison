%%
r:X {$$=$1 / 2;} ; next:Y {return /a/;};
ratio:Z { return $1 / 2 / 3; };
%%
const $ = 1;
const café = 2;
function $helper() { return $ / café; }
