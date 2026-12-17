import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { DOT, QUESTION, SLASH } from './unicode.ts'

export const nesting: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term, stack) {
    switch (stack.parser.nodeSet.types[term]?.name) {
      case '{':
      case '[':
      case '(':
      case 'InterpolationStart':
        return depth + 1
      case '}':
      case ']':
      case ')':
        return depth - 1
      default:
        return depth
    }
  },
  hash: (depth) => depth * 0x10000,
})

export const adjacentQuestions: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== QUESTION || input.peek(1) === DOT) return
    const previous = input.peek(-1)
    if (previous === SLASH || /\s/.test(String.fromCharCode(previous))) return
    const double = input.peek(1) === QUESTION
    const term = double ? terms.adjacentDoubleQuestion : terms.adjacentQuestion
    if (stack.canShift(term)) input.acceptToken(term, double ? 2 : 1)
  },
  { contextual: true },
)
