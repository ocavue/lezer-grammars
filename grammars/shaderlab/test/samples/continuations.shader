Shader "Tests/ContinuedComments" {
    SubShader {
        HLSLINCLUDE
        // continued \
        ENDHLSL \
        ENDHLSL
        float hlslIncludeValue;
        ENDHLSL
        Cull Back
        Pass {
            HLSLPROGRAM
            // continued \
            ENDHLSL
            float hlslProgramValue;
            ENDHLSL
            Cull Back
        }
        CGINCLUDE
        // continued \
        ENDCG \
        ENDCG
        float cgIncludeValue;
        ENDCG
        Cull Back
        Pass {
            CGPROGRAM
            // continued \
            ENDCG
            float cgProgramValue;
            ENDCG
            Cull Back
        }
        GLSLINCLUDE
        // continued \
        ENDGLSL \
        ENDGLSL
        float glslIncludeValue;
        ENDGLSL
        Cull Back
        Pass {
            GLSLPROGRAM
            // continued \
            ENDGLSL
            float glslProgramValue;
            ENDGLSL
            Cull Back
        }
    }
}
