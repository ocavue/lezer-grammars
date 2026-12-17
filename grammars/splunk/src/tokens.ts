import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { ASTERISK, SPACE, PIPE, COMMA, RIGHT_PAREN, RIGHT_BRACKET } from './unicode.ts'

export const stars: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== ASTERISK) return
    const next = input.peek(1)
    const end =
      next <= SPACE ||
      next === PIPE ||
      next === COMMA ||
      next === RIGHT_PAREN ||
      next === RIGHT_BRACKET
    if (end && input.peek(-1) > SPACE && stack.canShift(terms.Suffix)) {
      input.acceptToken(terms.Suffix, 1)
    } else if (stack.canShift(terms.Multiply) && !(end && (next < 0 || next > SPACE))) {
      input.acceptToken(terms.Multiply, 1)
    } else {
      input.acceptToken(terms.Star, 1)
    }
  },
  { contextual: true },
)
