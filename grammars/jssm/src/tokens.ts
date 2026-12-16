import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { AMPERSAND, BOTH, DOT, LEFT, RIGHT } from './unicode.ts'

export const spread: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (
      input.next === DOT &&
      input.peek(1) === DOT &&
      input.peek(2) === DOT &&
      input.peek(3) === AMPERSAND &&
      stack.canShift(terms.SpreadOp)
    ) {
      input.advance(3)
      input.acceptToken(terms.SpreadOp)
    }
  },
  { contextual: true, extend: true },
)

export const arrows: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = String.fromCharCode(input.next)
    if (!(LEFT + RIGHT + BOTH).includes(first) || !stack.canShift(terms.unicodeArrow)) return
    input.advance(
      LEFT.includes(first) && RIGHT.includes(String.fromCharCode(input.peek(1))) ? 2 : 1,
    )
    input.acceptToken(terms.unicodeArrow)
  },
  { contextual: true },
)
