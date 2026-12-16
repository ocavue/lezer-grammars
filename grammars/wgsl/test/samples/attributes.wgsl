@compute @workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) id: vec3<u32>, @builtin(local_invocation_index) li: u32) {
}

@compute @workgroup_size(block_size)
fn other() {}

struct Varyings {
  @builtin(position) @invariant position: vec4f,
  @location(0) @interpolate(perspective, centroid) uv: vec2f,
  @location(1) @interpolate(flat) id: u32,
  @builtin(clip_distances) clip: array<f32, 1>,
}

@vertex
fn vs(@location(0) @interpolate(linear, sample) p: vec4f) -> @builtin(position) @invariant vec4f {
  return p;
}

@diagnostic(off, derivative_uniformity)
fn f() {
  @diagnostic(warning, derivative_uniformity) if true {}
  @diagnostic(off, derivative_uniformity) {
    let x = 1;
  }
}
