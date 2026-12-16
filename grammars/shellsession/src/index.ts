import { parser as bashParser } from '@lezer-grammars/bash'
import type { SyntaxNodeRef } from '@lezer/common'
import { parseMixed } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { parser as sessionParser } from './parser.gen.ts'

function commandRange(node: SyntaxNodeRef) {
  if (node.type.id !== terms.Command) return false
  const next = node.node.nextSibling
  return { from: node.from, to: next ? next.from : node.to }
}

export const parser: LRParser = sessionParser.configure({
  wrap: parseMixed((node) => {
    return node.type.id === terms.CommandLine ? { parser: bashParser, overlay: commandRange } : null
  }),
})
