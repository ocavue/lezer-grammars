import { ContextTracker } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

export const nesting: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term) {
    if (term === terms.openBrace || term === terms.openBracket || term === terms.openParen)
      return depth + 1
    if (term === terms.closeBrace || term === terms.closeBracket || term === terms.closeParen)
      return depth - 1
    return depth
  },
  hash: (depth) => depth,
})
