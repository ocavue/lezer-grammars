float4 broken = ;
float4 fixed = 0;
cbuffer : register(b0) { float x; }
cbuffer Named : register(b0) { float y; }
struct S { float4 pos : ; };
struct T { float4 pos : SV_Position; };
float4 main() : SV_Target { return float4(1, 2, 3 }
float4 main2() : SV_Target { return float4(1, 2, 3, 4); }
[numthreads(8, 8, 1)
void CS() {}
[numthreads(8, 8, 1)]
void CS2() {}
