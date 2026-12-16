import { parser as diffParser } from '@lezer-grammars/diff'
import { parseMixed } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { parser as commitParser } from './parser.gen.ts'

export const parser: LRParser = commitParser.configure({
  wrap: parseMixed((node) => (node.type.id === terms.Diff ? { parser: diffParser } : null)),
})
