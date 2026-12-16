import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { HASH, DOT, NINE, OPEN_PAREN, SPACE, ZERO, UPPER_E, LOWER_E } from './unicode.ts'

export const specialTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (
      input.next === OPEN_PAREN &&
      input.peek(-1) > SPACE &&
      input.peek(-1) !== HASH &&
      stack.canShift(terms.callOpen)
    ) {
      input.advance()
      input.acceptToken(terms.callOpen)
    } else if (input.next >= ZERO && input.next <= NINE && stack.canShift(terms.trailingDot)) {
      let offset = 1
      while (input.peek(offset) >= ZERO && input.peek(offset) <= NINE) offset++
      if (input.peek(offset) !== DOT) return
      const after = input.peek(offset + 1)
      if (
        after === DOT ||
        (after >= ZERO && after <= NINE) ||
        after === UPPER_E ||
        after === LOWER_E
      )
        return
      input.advance(offset + 1)
      input.acceptToken(terms.trailingDot)
    }
  },
  { contextual: true },
)
