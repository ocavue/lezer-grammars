var<private> a: bool;
var<private> b: vec2<i32>;
var<private> c: vec4f;
var<private> d: vec3h;
var<private> e: mat3x3<f32>;
var<private> f: mat4x4f;
var<private> g: array<vec4<f32>, 4>;
var<private> h: array<array<u32, 2>, 3>;
var<private> i: atomic<u32>;
@group(0) @binding(0) var t1: texture_2d<f32>;
@group(0) @binding(1) var t2: texture_storage_2d<rgba8unorm, write>;
@group(0) @binding(2) var t3: texture_depth_2d;
@group(0) @binding(3) var t4: texture_multisampled_2d<u32>;
@group(0) @binding(4) var t5: texture_cube_array<f32>;
@group(0) @binding(5) var t6: texture_external;
@group(0) @binding(6) var s1: sampler;
@group(0) @binding(7) var s2: sampler_comparison;
@group(0) @binding(8) var<storage, read_write> counter: atomic<i32>;
fn g1(p: ptr<storage, array<u32>, read_write>) -> u32 {
  return arrayLength(p);
}
