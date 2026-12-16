#include "Common.hlsli"
#define MAX_LIGHTS 4

cbuffer PerFrame : register(b0)
{
    float4x4 viewProj;
    float3 cameraPos : packoffset(c4);
    uint lightCount;
};

Texture2D<float4> albedoMap : register(t0);
SamplerState linearSampler : register(s0);
StructuredBuffer<float4> lightColors : register(t1, space1);

struct VSInput
{
    float3 position : POSITION;
    float2 uv : TEXCOORD0;
};

struct PSInput
{
    float4 position : SV_Position;
    nointerpolation float2 uv : TEXCOORD0;
};

PSInput VSMain(VSInput input)
{
    PSInput output;
    output.position = mul(float4(input.position, 1.0f), viewProj);
    output.uv = input.uv;
    return output;
}

float4 PSMain(PSInput input) : SV_Target
{
    float4 color = albedoMap.Sample(linearSampler, input.uv);
    float3 light = 0.0h;
    [unroll]
    for (uint i = 0; i < MAX_LIGHTS; ++i)
    {
        light += lightColors[i].rgb * (i < lightCount ? 1.0 : 0.0);
    }
    return float4(color.rgb * light, color.a);
}
