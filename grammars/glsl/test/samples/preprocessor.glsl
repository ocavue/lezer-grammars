#version 300 es
#version 460 core
#extension GL_GOOGLE_include_directive : require
#extension GL_ARB_separate_shader_objects : enable
#define PI 3.14159265
#define SQUARE(x) ((x) * (x))
#define LONG_MACRO(a, b) \
  ((a) + \
   (b))
#undef PI
#ifdef USE_FOG
#ifndef FOG_DENSITY
# define FOG_DENSITY 0.5
#endif
#elif defined(USE_HAZE) && HAZE_LEVEL > 2
#else
#endif
#if __VERSION__ >= 300 // trailing comment
#endif /* block comment */
#include "common.glsl"
#include <packing>
#pragma optimize(off)
#define B /* c */ 2
#if A /* c */ && B
#endif
#pragma debug(on)
#line 10 2
#error unsupported configuration
#
void main() {
#ifdef USE_MAP
  gl_FragColor = vec4(1.0);
#endif
}
