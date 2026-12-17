Shader "FX/Shared" {
    HLSLINCLUDE
    // ENDHLSL
    #define LABEL "ENDHLSL"
    ENDHLSL
    SubShader {
        CGINCLUDE
        /* ENDCG */
        float ENDCG_extra;
        ENDCG
        Pass {
            CGPROGRAM
            #pragma target 3.0
            ENDCG
        }
        Pass {
            GLSLPROGRAM
            // ENDCG
            void main() {}
            ENDGLSL
        }
    }
}
