void Expressions()
{
    float4 color = tex.Sample(samp, uv);
    float shadow = shadowMap.SampleCmpLevelZero(shadowSamp, uv, depth);
    uint value = buf.Load(i);
    uint4 raw4 = raw.Load4(offset * 4);
    float4 element = buffer[i];
    output[id.xy] = color;
    float3 rgb = color.rgb;
    float2 swizzled = color.zyx.xy;
    float r = color.r;
    float3 cast = (float3)color;
    int truncated = (int)r;
    float3 multi = (float3)(color * 2.0);
    float t = r > 0.5 ? 1.0 : 0.0;
    float m = mul(world, float4(rgb, 1)).x;
    bool flag = !(a && b) || c;
    uint bits = (a << 2) | (b >> 1) & ~c ^ d;
    int arith = -a + b * c / d % e;
    bool cmp = a <= b && c >= d && e != f && g == h;
    x += 1;
    x -= 1;
    x *= 2;
    x /= 2;
    x <<= 1;
    i++;
    --j;
    a = b = c;
    float3x3 rot = float3x3(1, 0, 0, 0, 1, 0, 0, 0, 1);
    float2 zero = 0, one = 1;
    Particle p = (Particle)0;
    InterlockedAdd(counter[0], 1, previous);
    GroupMemoryBarrierWithGroupSync();
}

uint Shifts(uint a, uint b)
{
    bool c = a<b>>1;
    while (a < 3 >> 1) a++;
    float2 const r = 1;
    uint size = sizeof(uint2) + sizeof(Particle);
    return a < b >> 1;
}
