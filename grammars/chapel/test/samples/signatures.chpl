var A: [D] sync int;
var B: [D] 2*int;
var C: [D] (int, real);
var matrix: [D] [E] n*real(32);
proc f(a: int ...3) {}
proc g(a: real ...?n) param do return n;
proc h(param n: int, args: int ...(n+1)) {}
operator align(a: R, b: int) {}
operator #(a: R, b: int) {}
operator by(a: R, b: int) {}
operator R.<<(a: R, b: int) {}
a.b;
const window = a.b[1..<3];
const fraction = .25 + 2.5;
const item = [2, 4, 8](0);
const y = [1,2](0) * scale;
const z = [1,2;3,4](0,1);
const scaled = [1,2;3,4](i,j) * 2;
var pairs: [D] (int, real);
type Rows = [D] (n+1)*real;
proc cells(type T = [D] (int, real)) {}
var nested: [D] [E] (int, real);
