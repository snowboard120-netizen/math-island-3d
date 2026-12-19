Shader "Custom/ZeldaToonURP"
{
    Properties
    {
        _BaseColor ("Base Color", Color) = (0.30, 0.76, 0.32, 1)
        _BaseMap ("Base Texture", 2D) = "white" {}
        _ShadowColor ("Shadow Tint", Color) = (0.28, 0.36, 0.54, 1)
        _RimColor ("Rim Light Color", Color) = (1.0, 0.96, 0.82, 1)
        _RimPower ("Rim Power", Range(1.0, 8.0)) = 3.2
        _RimStrength ("Rim Strength", Range(0.0, 1.0)) = 0.32
        [HDR] _EmissionColor ("Emission Color", Color) = (0, 0, 0, 1)
    }

    SubShader
    {
        Tags { "RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" }
        LOD 200

        Pass
        {
            Name "ForwardLit"
            Tags { "LightMode"="UniversalForward" }

            HLSLPROGRAM
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fog

            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"

            struct Attributes
            {
                float4 positionOS : POSITION;
                float3 normalOS   : NORMAL;
                float2 uv         : TEXCOORD0;
            };

            struct Varyings
            {
                float4 positionHCS : SV_POSITION;
                float3 normalWS    : TEXCOORD0;
                float3 positionWS  : TEXCOORD1;
                float2 uv          : TEXCOORD2;
                float  fogFactor   : TEXCOORD3;
            };

            TEXTURE2D(_BaseMap);
            SAMPLER(sampler_BaseMap);

            CBUFFER_START(UnityPerMaterial)
                float4 _BaseColor;
                float4 _BaseMap_ST;
                float4 _ShadowColor;
                float4 _RimColor;
                float  _RimPower;
                float  _RimStrength;
                float4 _EmissionColor;
            CBUFFER_END

            Varyings vert(Attributes IN)
            {
                Varyings OUT;
                VertexPositionInputs posInputs = GetVertexPositionInputs(IN.positionOS.xyz);
                VertexNormalInputs normInputs = GetVertexNormalInputs(IN.normalOS);
                OUT.positionHCS = posInputs.positionCS;
                OUT.positionWS = posInputs.positionWS;
                OUT.normalWS = normInputs.normalWS;
                OUT.uv = TRANSFORM_TEX(IN.uv, _BaseMap);
                OUT.fogFactor = ComputeFogFactor(posInputs.positionCS.z);
                return OUT;
            }

            half4 frag(Varyings IN) : SV_Target
            {
                float3 N = normalize(IN.normalWS);
                float3 V = normalize(GetWorldSpaceViewDir(IN.positionWS));
                float4 shadowCoord = TransformWorldToShadowCoord(IN.positionWS);
                Light mainLight = GetMainLight(shadowCoord);

                float ndl = dot(N, mainLight.direction) * mainLight.shadowAttenuation;

                // Zelda Wind Waker / BotW 3-band stylized toon shading
                float toonRamp = (ndl > 0.45) ? 1.0 : ((ndl > 0.05) ? 0.72 : 0.42);
                half4 texCol = SAMPLE_TEXTURE2D(_BaseMap, sampler_BaseMap, IN.uv) * _BaseColor;

                float3 litColor = lerp(texCol.rgb * _ShadowColor.rgb, texCol.rgb * mainLight.color, toonRamp);

                // Warm Fresnel rim light
                float rim = pow(1.0 - saturate(dot(N, V)), _RimPower) * _RimStrength;
                float3 finalCol = litColor + (_RimColor.rgb * rim) + _EmissionColor.rgb;

                finalCol = MixFog(finalCol, IN.fogFactor);
                return half4(finalCol, 1.0);
            }
            ENDHLSL
        }

        UsePass "Universal Render Pipeline/Lit/ShadowCaster"
    }
}
