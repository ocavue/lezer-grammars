import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { OPEN, STAR, CLOSE } from './unicode.ts'

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== OPEN || input.peek(1) !== STAR) return
  input.advance(2)
  let depth = 1
  while (depth > 0 && input.peek(0) >= 0) {
    const first = input.peek(0)
    const second = input.advance()
    if (first === OPEN && second === STAR) {
      depth++
      input.advance()
    } else if (first === STAR && second === CLOSE) {
      depth--
      input.advance()
    }
  }
  input.acceptToken(terms.Comment)
})
