import type { LRParser } from '@lezer/lr'

import { parser as base } from './parser.gen.ts'
import { boundaries, createBoundaries } from './tokens.ts'

const tail = base.configure({ top: 'ActionTail' })
export const parser: LRParser = base.configure({
  tokenizers: [{ from: boundaries, to: createBoundaries(tail) }],
})
