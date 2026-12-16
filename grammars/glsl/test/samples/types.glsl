vec2 a2; vec3 a3; vec4 a4;
ivec2 i2; uvec3 u3; bvec4 b4; dvec2 d2;
mat2 m2; mat3 m3; mat4 m4; mat2x3 m23; mat4x3 m43; dmat4 dm4;
sampler2D s2; samplerCube sc; sampler2DShadow ss; isampler3D is3;
usampler2DArray usa; samplerBuffer sb; sampler2DMS sms;
image2D img; uimage3D uimg; texture2D tex; sampler smp;
atomic_uint counter;
float16_t half1; f16vec3 half3; uint64_t big;

struct Material {
  vec3 albedo;
  float roughness, metallic;
  sampler2D maps[3];
};

struct { int x; } anonymous;

Material materials[4];
float weights[3] = float[3](0.25, 0.5, 0.25);
float[2] pair = float[](1.0, 2.0);
vec2 points[2][3];
Material m = Material(vec3(1.0), 0.5, 0.0, maps);
vec3 colors[2] = { vec3(1.0, 0.0, 0.0), vec3(0.0, 1.0, 0.0), };
mat2 identity = { { 1.0, 0.0 }, { 0.0, 1.0 } };
