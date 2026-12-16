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
