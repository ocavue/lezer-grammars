fn expressions(a: f32, b: vec4f, m: mat4x4f, i: u32, ok: bool) {
  let x = -a * 2.0 + a / 3.0 - a % 1.5;
  let y = (i << 2u) | (i >> 1u) & ~i ^ 0xffu;
  let z = a < 1.0 && a > -1.0 || !ok;
  let w = a <= 1.0 != (a >= 2.0);
  let c = b.xyz * b.w;
  let d = m[0][1];
  let e = (m * b).rgba;
  let f = vec4<f32>(1.0, 2.0, 3.0, 4.0);
  let g = array<i32, 3>(1, 2, 3);
  let h = array(1, 2, 3)[i];
  let j = bitcast<u32>(a);
  let k = select(1.0, 2.0, a < b.x);
  let l = textureSampleLevel(t, s, vec2(0.5), 0.0).r;
  let p = &data[i];
  let q = (*p).field;
  let r = vec2<bool>((a < b.x), (c.x > a));
}
