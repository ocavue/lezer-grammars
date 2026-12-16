#version 450 core

#define MAX_LIGHTS 4

layout(location = 0) in vec3 vPosition;
layout(location = 1) in vec3 vNormal;
layout(location = 2) in vec2 vUv;

layout(location = 0) out vec4 outColor;

struct Light {
  vec3 position;
  vec3 color;
  float radius;
};

layout(std140, binding = 0) uniform Scene {
  Light lights[MAX_LIGHTS];
  int lightCount;
  vec3 cameraPosition;
} scene;

layout(binding = 1) uniform sampler2D albedoMap;

float attenuate(in float distance, in float radius) {
  float x = clamp(1.0 - pow(distance / radius, 4.0), 0.0, 1.0);
  return x * x / (distance * distance + 1.0);
}

void main() {
  vec3 albedo = texture(albedoMap, vUv).rgb;
  vec3 normal = normalize(vNormal);
  vec3 result = vec3(0.0);

  for (int i = 0; i < scene.lightCount; ++i) {
    Light light = scene.lights[i];
    vec3 toLight = light.position - vPosition;
    float diffuse = max(dot(normal, normalize(toLight)), 0.0);
    result += albedo * light.color * diffuse * attenuate(length(toLight), light.radius);
  }

  outColor = vec4(result, 1.0);
}
