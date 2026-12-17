import { parser as glsl } from '@lezer-grammars/glsl'
import { parser as hlsl } from '@lezer-grammars/hlsl'
import { parseMixed } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import { parser as base } from './parser.gen.ts'

export const parser: LRParser = base.configure({
  wrap: parseMixed((node) => {
    if (node.name === 'HLSLCode' || node.name === 'CGCode') return { parser: hlsl }
    if (node.name === 'GLSLCode') return { parser: glsl }
    return null
  }),
})
