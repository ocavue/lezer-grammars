namespace math {
  template<typename T> T twice(T n) { return n + n; }
}
@interface Source
- (int)value;
@end
int compute(Source *source) {
  auto scale = [source](int x) { return x * [source value]; };
  return math::twice<int>(scale(3));
}

int count = 1'000;
unsigned mask = 0b1100'0011u;
long color = 0xFF'00'AB;
double ratio = 1'234.5'6e1'0;
char digit = '7';
const char *label = "1'000";
