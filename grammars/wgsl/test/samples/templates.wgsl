fn templates(a: i32, b: i32, c: i32) {
  let lt = a < b;
  let gt = a > b;
  let both = a < b && b > c;
  let shifted = a << 2;
  let call = max(a < b, c);
  let nested = array<vec2<u32>, 2>();
  let deep = array<array<array<f32, 2>, 2>, 2>();
  let expr = array<f32, (2 > 1)>();
  if a < b { }
  for (var i = 0; i < 4; i++) { }
  let v: vec2<f32>= vec2<f32>(1.0);
}
