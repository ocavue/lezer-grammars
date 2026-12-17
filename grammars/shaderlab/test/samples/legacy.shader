/* Fixed function */
Shader "Legacy/Glow" {
    SubShader {
        Pass {
            Lighting On
            BindChannels { Bind "Color", color }
            Material { Diffuse (1,1,1,1) Ambient [_Color] }
            Fog { Mode Off }
            SetTexture [_MainTex] { combine texture * primary }
        }
    }
}
