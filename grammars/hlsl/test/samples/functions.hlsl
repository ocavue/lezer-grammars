float4 main(float4 pos : SV_Position, float2 uv : TEXCOORD0) : SV_Target
{
    return float4(uv, 0, 1);
}

void Split(in float3 v, out float x, inout float y, uniform float bias = 0.5)
{
    x = v.x;
    y += v.y + bias;
}

[numthreads(8, 8, 1)]
void CSMain(uint3 id : SV_DispatchThreadID, uint gi : SV_GroupIndex)
{
    output[id.xy] = tex.Load(int3(id.xy, 0));
}

[earlydepthstencil]
float4 PS(PSInput i) : SV_Target0 { return i.color; }

[RootSignature("RootFlags(0), CBV(b0)")]
float4 VS(float3 p : POSITION) : SV_Position { return float4(p, 1); }

[shader("vertex")]
float4 LibVS(uint id : SV_VertexID) : SV_Position { return 0; }

[maxvertexcount(3)]
void GS(triangle VSOut input[3], inout TriangleStream<GSOut> stream)
{
    stream.Append(input[0]);
    stream.RestartStrip();
}

[domain("tri")]
[partitioning("fractional_odd")]
[outputtopology("triangle_cw")]
[outputcontrolpoints(3)]
[patchconstantfunc("PatchConstants")]
HSOut HS(InputPatch<VSOut, 3> patch, uint id : SV_OutputControlPointID)
{
    HSOut o;
    o.pos = patch[id].pos;
    return o;
}

[[vk::binding(0, 1)]]
Texture2D vkTexture;

template<typename T>
T Max3(T a, T b, T c)
{
    return max(a, max(b, c));
}

template<typename T, uint N>
struct Array
{
    T data[N];
};

float Forward(float x);

struct Vec
{
    float x;
    Vec operator+(Vec other) { Vec r; r.x = x + other.x; return r; }
};

float LoadTemplated(uint addr)
{
    float4 v = buf.Load<float4>(addr);
    return vk::RawBufferLoad<float>(addr) + Utils::Square(v.x) + Mode::On;
}

[RootSignature("RootFlags(0), "
               "CBV(b0)")]
float4 Concat() : SV_Target { return 0; }

template<typename T> struct B { T value; };
template<> struct B<SamplerState> { SamplerState value; };

struct RayDesc { float3 Origin; };
