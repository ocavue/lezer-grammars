import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SLASH, STAR, GREATER, EQUAL } from './unicode.ts'

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== SLASH || input.peek(1) !== STAR) return
  input.advance(2)
  let depth = 1
  while (depth && input.peek(0) >= 0) {
    const ch = input.peek(0)
    if (ch === SLASH && input.peek(1) === STAR) {
      depth++
      input.advance(2)
    } else if (ch === STAR && input.peek(1) === SLASH) {
      depth--
      input.advance(2)
    } else {
      input.advance()
    }
  }
  input.acceptToken(terms.BlockComment)
})

export const shifts: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== GREATER || input.peek(1) !== GREATER) return
    const assign = input.peek(2) === EQUAL
    const token = assign ? terms.ShiftAssign : terms.ShiftRight
    if (stack.canShift(token)) input.acceptToken(token, assign ? 3 : 2)
  },
  { contextual: true },
)
