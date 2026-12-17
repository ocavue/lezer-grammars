import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CARRIAGE_RETURN, NEWLINE } from './unicode.ts'

export const shortStringEnd: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (
      (input.next === NEWLINE || input.next === CARRIAGE_RETURN) &&
      stack.canShift(terms.lineEnd)
    ) {
      input.acceptToken(terms.lineEnd)
    }
  },
  { contextual: true },
)
