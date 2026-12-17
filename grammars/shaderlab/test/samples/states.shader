Shader "FX/Overlay" {
    SubShader {
        LOD 200
        Tags { "Queue"="Transparent" "RenderType"="Transparent" }
        Blend 0 SrcAlpha OneMinusSrcAlpha, One One
        BlendOp Add, Max
        ColorMask RGB 0
        ZWrite Off ZTest LEqual
        Offset -1, -2
        Pass {
            Stencil { Ref 2 Comp Equal Pass Replace Fail Keep ZFail IncrSat }
            AlphaToMask On
        }
    }
}
