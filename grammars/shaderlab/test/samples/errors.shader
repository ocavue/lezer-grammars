Shader "Errors" {
    Properties {
        _A ("A", Float) =
        _B ("B", Float) = 1
    }
    SubShader {
        Pass {
            Cull @
            ZWrite On
        }
    }
}
