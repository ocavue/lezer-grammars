interface Both : Left, Right {}
typedef Count (Printable) = int;
struct Outer { struct inner { int n; } }
interface Single : Left { fn void run(); }
typedef Pair (Left, Right) = inline int;
struct Data (Printable) { union { int n; float f; } }
