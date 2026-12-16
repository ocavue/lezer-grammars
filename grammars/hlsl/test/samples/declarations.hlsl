cbuffer Material : register(b2, space1)
{
    float4 baseColor : packoffset(c0);
    float roughness : packoffset(c1.x);
    float metallic : packoffset(c1.y);
}

tbuffer Bones : register(t3)
{
    float4x4 boneMatrices[64];
}

static const float PI = 3.14159265f;
static const uint2 offsets[2] = { uint2(0, 1), uint2(1, 0) };
groupshared float sharedData[256];
row_major float4x4 world;
column_major float3x3 normalMatrix;
uniform float time;
extern float scale = 1.0;
precise float result;

struct Vertex
{
    float3 position : POSITION;
    float3 normal : NORMAL;
    float2 uv : TEXCOORD0;
    linear float4 color : COLOR0;
    centroid float2 lightmapUV : TEXCOORD1;
    noperspective float depth : DEPTH;
    uint flags : 4;
    uint mask : 28;
};

struct Light
{
    float3 direction;
    float intensity;
    void Reset();

    float3 Apply(float3 n)
    {
        return saturate(dot(n, -direction)) * intensity;
    }
};

interface IShade
{
    float3 Shade(float3 n);
};

class Lambert : IShade
{
    float3 albedo;
    float3 Shade(float3 n) { return albedo; }
};

namespace Utils
{
    float Square(float x) { return x * x; }
}

void Light::Reset() { intensity = 0; }

enum class Mode : uint
{
    Off = 0,
    On,
};

using Color3 = float3;
using namespace Utils;
