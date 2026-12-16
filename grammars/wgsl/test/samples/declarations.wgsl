alias Index = u32;
alias Positions = array<vec3<f32>, 16>;

const PI = 3.14159265;
const SIZE: u32 = 64u;
const_assert SIZE > 0u;

override block_size = 16;
@id(1200) override gain: f32;

var<private> seed: u32 = 1u;
var<workgroup> tile: array<array<f32, 16>, 16>;
@group(0) @binding(0) var<storage, read_write> data: array<f32>;

struct Light {
  position: vec3f,
  @align(16) color: vec3f,
  @size(16) intensity: f32
};

struct Empty {}

fn add(a: i32, b: i32) -> i32 {
  return a + b;
}

fn noop() {}

fn modify(p: ptr<function, f32>) {
  *p = *p + 1.0;
}

@must_use
fn square(x: f32) -> f32 { return x * x; }
;
