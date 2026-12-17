import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CR, LF, LINE_SEPARATOR, PARAGRAPH_SEPARATOR } from './unicode.ts'

export const lineEnd: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    const ch = input.next
    if (ch < 0 || ch === LF || ch === CR || ch === LINE_SEPARATOR || ch === PARAGRAPH_SEPARATOR) {
      input.acceptToken(terms.endOfLine)
    }
  },
  { contextual: true },
)

interface Context {
  end: number
  depth: number
}

export const recovery: ContextTracker<Context> = new ContextTracker<Context>({
  start: { end: 0, depth: 0 },
  shift({ end, depth }, term, stack, input) {
    return {
      end: end === input.pos && (term === terms.endOfLine || stack.pos > end) ? stack.pos : -1,
      depth:
        term === terms.openBrace || term === terms.openSquare || term === terms.openIterator
          ? depth + 1
          : depth,
    }
  },
  reduce(context, term) {
    return term === terms.Block ||
      term === terms.Brackets ||
      term === terms.Index ||
      term === terms.TypeArguments ||
      term === terms.TypeParameters
      ? { end: context.end, depth: context.depth - 1 }
      : context
  },
  reuse({ end, depth }, _node, stack, input) {
    return { end: end === input.pos ? stack.pos : -1, depth }
  },
  hash: ({ end, depth }) => (depth * 2 + Number(end < 0)) * 0x10000,
})
