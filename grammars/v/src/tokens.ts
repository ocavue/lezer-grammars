import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SLASH, STAR } from './unicode.ts'

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== SLASH || input.peek(1) !== STAR) return
  input.advance(2)
  let depth = 1
  while (depth && input.peek(0) >= 0) {
    const a = input.advance()
    if (a === STAR && input.peek(-1) === SLASH) {
      depth++
      input.advance()
    } else if (a === SLASH && input.peek(-1) === STAR) {
      depth--
      input.advance()
    }
  }
  input.acceptToken(terms.BlockComment)
})

export const nesting: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term) {
    if (term === terms.blockStart || term === terms.openParen) return depth + 1
    if (term === terms.closeParen) return depth - 1
    return depth
  },
  reduce: (depth, term) => (term === terms.Block ? depth - 1 : depth),
  hash: (depth) => depth,
})
