typedef int (^Transform)(int);
int run(int seed) {
  __block int total = seed;
  Transform add = ^int(int n) {
    total += n;
    return total;
  };
  return add(4);
}
