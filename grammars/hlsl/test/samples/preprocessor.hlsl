#include "Common.hlsli"
#include <Shared.hlsli>
#define PI 3.14159
#define SQUARE(x) ((x) * (x))
#define LONG_MACRO(a, b) \
    a + \
    b
#undef PI
#ifdef USE_SHADOWS
float shadow;
#elif defined(USE_AO)
float ao;
#else
float none;
#endif
#ifndef FEATURE
#define FEATURE 1
#endif
#if FEATURE > 0 // enabled
#pragma pack_matrix(row_major)
#endif
#pragma warning(disable : 3571)
#line 10 "file.hlsl"
#error "Unsupported" /* block */
  #  define INDENTED 1
#
float value = SQUARE(2);
