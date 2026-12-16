// Instanced particles with a simple lighting pass
enable f16;

struct Camera {
  view_proj: mat4x4<f32>,
  position: vec3f,
}

struct VertexOutput {
  @builtin(position) clip_position: vec4<f32>,
  @location(0) color: vec4f,
  @location(1) @interpolate(flat) instance: u32,
}

@group(0) @binding(0) var<uniform> camera: Camera;
@group(0) @binding(1) var<storage, read> offsets: array<vec4f>;
@group(1) @binding(0) var color_texture: texture_2d<f32>;
@group(1) @binding(1) var color_sampler: sampler;

const LIGHT_DIR = vec3f(0.5, 1.0, 0.25);
override scale: f32 = 1.0;

@vertex
fn vs_main(@location(0) position: vec3f, @builtin(instance_index) index: u32) -> VertexOutput {
  var out: VertexOutput;
  let world = position * scale + offsets[index].xyz;
  out.clip_position = camera.view_proj * vec4(world, 1.0);
  out.color = vec4f(f32(index % 3u) / 2.0, 0.5, 1.0, 1.0);
  out.instance = index;
  return out;
}

@fragment
fn fs_main(in: VertexOutput) -> @location(0) vec4f {
  let base = textureSample(color_texture, color_sampler, in.clip_position.xy / 512.0);
  let light = max(dot(normalize(LIGHT_DIR), vec3f(0.0, 0.0, 1.0)), 0.1);
  if (in.instance & 1u) == 0u {
    discard;
  }
  return base * in.color * light;
}
