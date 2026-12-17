// Reuse an existing pass
Shader "FX/Copy" {
    SubShader {
        GrabPass { "_Scene" }
        UsePass "FX/LIT/BASE"
    }
    Dependency "AddPassShader" = "FX/Add"
    FallBack "Diffuse"
    CustomEditor "Tools.CopyGUI"
    CustomEditorForRenderPipeline "Tools.CustomGUI" "Tools.Pipeline"
}
