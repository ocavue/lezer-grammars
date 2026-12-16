precision highp float;
precision mediump int;
precision lowp sampler2D;

layout(location = 0) in vec3 position;
layout(location = 1) in vec2 uv;
flat out int instanceId;
smooth out vec2 vUv;
noperspective out float depth;
centroid out vec4 color;
sample out vec3 samplePosition;
invariant gl_Position;
precise out float total;
attribute vec4 legacyPosition;
varying vec2 legacyUv;
uniform mat4 modelViewProjection;
const float scale = 2.0;

layout(std430, binding = 3) coherent restrict readonly buffer Particles {
  vec4 positions[];
} particles;

layout(rgba8, binding = 0) uniform writeonly image2D outputImage;
layout(binding = 1) uniform volatile coherent uimage2D counters;
layout(binding = 2, offset = 4) uniform atomic_uint hits;
layout(push_constant) uniform PushConstants {
  mat4 transform;
} pc;
layout(local_size_x = 16, local_size_y = 16) in;
layout(triangles, invocations = 2) in;
layout(shared, column_major) uniform;
shared float tile[256];
subroutine vec4 Shade(vec3 normal);
subroutine(Shade) vec4 flatShade(vec3 normal) { return vec4(1.0); }
subroutine uniform Shade shade;
