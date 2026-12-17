const plane: domain(2) = {1..8, 0..<16};
var grid: [plane] int;
forall (i, j) in plane do grid[i,j] = i*j;
const row = grid[2, ..];
const odds = 1.. by 2 # 5;
var sequence = [i in 1..5] i**2;
const offsets = -5..-1;
const first = [2, 4, 8][0];
const weights = ["apple" => 2, "pear" => 3];
