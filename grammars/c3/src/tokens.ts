import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { slash, star } from './unicode.ts'

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== slash || input.peek(1) !== star) return
  input.advance(2)
  let depth = 1
  while (depth && input.peek(0) >= 0) {
    const current = input.peek(0)
    if (current === slash && input.peek(1) === star) {
      depth++
      input.advance(2)
    } else if (current === star && input.peek(1) === slash) {
      depth--
      input.advance(2)
    } else input.advance()
  }
  input.acceptToken(terms.BlockComment)
})

export const nesting: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term) {
    if (term === terms.openBrace) return depth + 1
    if (term === terms.closeBrace) return depth - 1
    return depth
  },
  hash: (depth) => depth * 0x10000,
})
