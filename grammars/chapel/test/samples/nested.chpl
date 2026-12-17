type Pair = ([1..3] (int, real), bool);
type Rows = ([1..3] (n+1)*real, bool);
var a: [1..2] (int, [1..3] (real, bool));
type Matrix = (([D] (i,j), k), [E] (n)*scale);
const matrix = (([D] (i,j), k), [E] (n)*scale);
type Nested = [D] (x, [E] (i,j));
const indexed = [D] (x, [E] (i,j));
type Block = n*([D] (i,j), flag);
const block = n*([D] (i,j), flag);
