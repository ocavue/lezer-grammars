void main() {
  vec4 color = vec4(1.0);
  color.rgb = color.bgr * 0.5;
  color.xy = color.zw;
  float a = color.r + color.g - color.b * color.a / 2.0;
  int bits = (1 << 4) | (8 >> 1) & ~3 ^ 5 % 3;
  bool logic = !(a > 0.0) && a <= 1.0 || a >= 2.0 ^^ a != 3.0;
  float pick = a > 0.5 ? 1.0 : 0.0;
  int i = 0, j = 1;
  i++; j--; ++i; --j;
  a += 1.0; a -= 1.0; a *= 2.0; a /= 2.0;
  bits %= 2; bits <<= 1; bits >>= 1; bits &= 1; bits |= 2; bits ^= 3;
  i = j = 2;
  float value = (a, 2.0);
  float len = color.length();
  vec3 v = normalize(cross(vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0)));
  float arr[3] = float[3](1.0, 2.0, 3.0);
  float element = arr[i + 1];
  mat3 rotation = mat3(1.0);
  float cell = rotation[1][2];
  float neg = -a + +a;
  debugPrintfEXT("value: %f \"quoted\"\n", a);
  vec2 chain = texture(sampler2D(tex, smp), vec2(0.5)).xy;
}
