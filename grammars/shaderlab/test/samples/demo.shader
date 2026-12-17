Shader "Examples/SolidTint"
{
    Properties
    {
        [MainColor] _Tint ("Tint", Color) = (0.2, 0.6, 1, 1)
        _Strength ("Strength", Range(0, 1)) = 0.8
    }
    SubShader
    {
        Tags { "RenderType" = "Opaque" }
        Pass
        {
            Name "Solid"
            Cull Back
            ZWrite On
            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #include "UnityCG.cginc"
            float4 _Tint;
            float _Strength;

            float4 vert(float4 pos : POSITION) : SV_POSITION
            {
                return UnityObjectToClipPos(pos);
            }

            float4 frag() : SV_Target
            {
                return float4(_Tint.rgb * _Strength, 1);
            }
            ENDHLSL
        }
    }
    Fallback Off
}
