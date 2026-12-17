import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { ASTERISK, SLASH, SPACE } from './unicode.ts'

export const operators: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (
      input.next === SLASH &&
      stack.canShift(terms.Divide) &&
      (input.peek(-1) > SPACE || !stack.canShift(terms.Path))
    ) {
      input.acceptToken(terms.Divide, 1)
      return
    }
    if (input.next !== ASTERISK) return
    if (stack.canShift(terms.Multiply)) {
      input.acceptToken(terms.Multiply, 1)
    } else if (input.peek(-1) > SPACE && stack.canShift(terms.Suffix)) {
      input.acceptToken(terms.Suffix, 1)
    } else {
      input.acceptToken(terms.Star, 1)
    }
  },
  { contextual: true },
)
