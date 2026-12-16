/** Build a table of square numbers. */
module Squares {
  int square(int n) {
    result = n * n
  }

  predicate isEven(int n) {
    n % 2 = 0
  }

  int step(int n) {
    result = square(n + 1) - square(n)
  }
}

// Show the gap to the next square.
from int n
where n in [1 .. 20] and Squares::isEven(n)
select n, Squares::square(n) as value, Squares::step(n) as gap
order by gap desc
