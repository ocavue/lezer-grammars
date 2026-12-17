import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SLASH, STAR, QUOTE, APOSTROPHE, BACKSLASH, LF, CR } from './unicode.ts'

const keywords = new Map<string, number>([
  ['shader', terms.ShaderKeyword],
  ['properties', terms.PropertiesKeyword],
  ['subshader', terms.SubShaderKeyword],
  ['category', terms.CategoryKeyword],
  ['pass', terms.PassKeyword],
  ['grabpass', terms.GrabPassKeyword],
  ['usepass', terms.UsePassKeyword],
  ['tags', terms.TagsKeyword],
  ['packagerequirements', terms.RequirementsKeyword],
  ['fallback', terms.FallbackKeyword],
  ['dependency', terms.DependencyKeyword],
  ['customeditor', terms.EditorKeyword],
  ['customeditorforrenderpipeline', terms.PipelineEditorKeyword],
  ['stencil', terms.StencilKeyword],
  ['bind', terms.BindKeyword],
  ['combine', terms.CombineKeyword],
  ['hlslprogram', terms.HLSLStart],
  ['hlslinclude', terms.HLSLStart],
  ['cgprogram', terms.CGStart],
  ['cginclude', terms.CGStart],
  ['glslprogram', terms.GLSLStart],
  ['glslinclude', terms.GLSLStart],
])
for (const name of ['fog', 'material', 'settexture', 'bindchannels'])
  keywords.set(name, terms.BlockName)
for (const name of [
  'name',
  'lod',
  'cull',
  'zwrite',
  'ztest',
  'zclip',
  'offset',
  'blend',
  'blendop',
  'colormask',
  'alphatomask',
  'conservative',
  'alphatest',
  'lighting',
  'separatespecular',
  'colormaterial',
  'color',
  'ref',
  'readmask',
  'writemask',
  'comp',
  'fail',
  'zfail',
  'compfront',
  'compback',
  'passfront',
  'passback',
  'failfront',
  'failback',
  'zfailfront',
  'zfailback',
  'mode',
  'density',
  'range',
  'diffuse',
  'ambient',
  'specular',
  'shininess',
  'emission',
  'constantcolor',
  'matrix',
  'requireoptions',
])
  keywords.set(name, terms.CommandName)

export function keyword(value: unknown, _stack: unknown): number {
  const term = keywords.get(String(value).toLowerCase())
  return term ?? -1
}

function isWord(code: number): boolean {
  return /\w/.test(String.fromCharCode(code))
}

function embedded(marker: string, body: number, end: number): ExternalTokenizer {
  return new ExternalTokenizer((input) => {
    let quote = 0
    let block = false
    let line = false
    let word = false
    const start = input.pos
    while (input.next >= 0) {
      const c = input.next
      const next = input.peek(1)
      if (line) {
        if (c === BACKSLASH && next >= 0) input.advance()
        else if (c === LF) line = false
      } else if (block) {
        if (c === STAR && next === SLASH) {
          input.advance()
          block = false
        }
      } else if (quote) {
        if (c === BACKSLASH && next >= 0) input.advance()
        else if (c === quote || c === LF || c === CR) quote = 0
      } else if (c === SLASH && next === SLASH) line = true
      else if (c === SLASH && next === STAR) {
        block = true
        input.advance()
      } else if (c === QUOTE || c === APOSTROPHE) quote = c
      else if (
        !word &&
        String.fromCharCode(c).toUpperCase() === marker[0] &&
        !isWord(input.peek(marker.length)) &&
        [...marker].every((ch, i) => String.fromCharCode(input.peek(i)).toUpperCase() === ch)
      ) {
        if (input.pos === start) {
          input.acceptToken(end, marker.length)
          return
        }
        break
      }
      word = isWord(c)
      input.advance()
    }
    if (input.pos > start) input.acceptToken(body)
  })
}
export const hlsl: ExternalTokenizer = embedded('ENDHLSL', terms.HLSLCode, terms.HLSLEnd)
export const cg: ExternalTokenizer = embedded('ENDCG', terms.CGCode, terms.CGEnd)
export const glsl: ExternalTokenizer = embedded('ENDGLSL', terms.GLSLCode, terms.GLSLEnd)
