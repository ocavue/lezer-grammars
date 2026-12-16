import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { EQUALS, GREATER_THAN } from './unicode.ts'

const numericType =
  /^(?:bool|u?int|half|float|double|min16float|min10float|min16u?int|min12int|u?int(?:16|32|64)_t|float(?:16|32|64)_t)(?:[1-4](?:x[1-4])?)?$/

const objectTypes: ReadonlySet<string> = new Set([
  'void',
  'string',
  'vector',
  'matrix',
  'int8_t4_packed',
  'uint8_t4_packed',
  'Buffer',
  'RWBuffer',
  'ByteAddressBuffer',
  'RWByteAddressBuffer',
  'StructuredBuffer',
  'RWStructuredBuffer',
  'AppendStructuredBuffer',
  'ConsumeStructuredBuffer',
  'ConstantBuffer',
  'TextureBuffer',
  'RasterizerOrderedBuffer',
  'RasterizerOrderedByteAddressBuffer',
  'RasterizerOrderedStructuredBuffer',
  'RasterizerOrderedTexture1D',
  'RasterizerOrderedTexture1DArray',
  'RasterizerOrderedTexture2D',
  'RasterizerOrderedTexture2DArray',
  'RasterizerOrderedTexture3D',
  'Texture1D',
  'Texture1DArray',
  'Texture2D',
  'Texture2DArray',
  'Texture2DMS',
  'Texture2DMSArray',
  'Texture3D',
  'TextureCube',
  'TextureCubeArray',
  'RWTexture1D',
  'RWTexture1DArray',
  'RWTexture2D',
  'RWTexture2DArray',
  'RWTexture2DMS',
  'RWTexture2DMSArray',
  'RWTexture3D',
  'FeedbackTexture2D',
  'FeedbackTexture2DArray',
  'sampler',
  'SamplerState',
  'SamplerComparisonState',
  'InputPatch',
  'OutputPatch',
  'PointStream',
  'LineStream',
  'TriangleStream',
  'RaytracingAccelerationStructure',
  'RayQuery',
  'BlendState',
  'DepthStencilState',
  'RasterizerState',
  'VertexShader',
  'PixelShader',
  'GeometryShader',
  'HullShader',
  'DomainShader',
  'ComputeShader',
])

const qualifiers: ReadonlySet<string> = new Set([
  'in',
  'out',
  'inout',
  'uniform',
  'static',
  'const',
  'extern',
  'volatile',
  'inline',
  'export',
  'unsigned',
  'groupshared',
  'globallycoherent',
  'row_major',
  'column_major',
  'nointerpolation',
  'noperspective',
  'centroid',
  'precise',
  'shared',
  'snorm',
  'unorm',
  'reordercoherent',
])

export function specializeIdentifier(value: unknown, _stack: unknown): number {
  if (typeof value !== 'string') return -1
  if (numericType.test(value) || objectTypes.has(value)) return terms.PrimitiveType
  if (qualifiers.has(value)) return terms.Qualifier
  return -1
}

const softQualifiers: ReadonlySet<string> = new Set([
  'linear',
  'sample',
  'point',
  'line',
  'triangle',
  'lineadj',
  'triangleadj',
  'vertices',
  'indices',
  'primitives',
  'payload',
])

export function extendIdentifier(value: unknown, _stack: unknown): number {
  if (value === 'pass') return terms.passKeyword
  if (value === 'RayDesc' || value === 'BuiltInTriangleIntersectionAttributes')
    return terms.libraryType
  return typeof value === 'string' && softQualifiers.has(value) ? terms.softQualifier : -1
}

export const templateEndToken: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (
      input.next === GREATER_THAN &&
      input.peek(1) !== GREATER_THAN &&
      input.peek(1) !== EQUALS &&
      stack.canShift(terms.templateEnd)
    ) {
      input.acceptToken(terms.templateEnd, 1)
    }
  },
  { contextual: true },
)
