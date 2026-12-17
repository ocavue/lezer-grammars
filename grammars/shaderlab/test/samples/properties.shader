Shader "Tools/Controls" {
    Properties {
        [Header(Base Layer)] [NoScaleOffset] _Map ("Map", 2D) = "white" {}
        [Enum(UnityEngine.Rendering.CullMode)] _Face ("Face", Float) = 2
        [Enum(Low,0,High,1)] _Level ("Level", Integer) = 1
        _Bias ("Bias", Range(-2, 2)) = -1.5e-2
        _Axis ("Direction", Vector) = (0, .5, 1, 0)
        _Volume ("Volume", 3D) = "" {}
    }
    SubShader { Pass { Cull [_Face] } }
}
