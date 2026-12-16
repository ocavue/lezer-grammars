import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { NEXT_SELECTOR, SELECTOR_BOUNDARY } from './unicode.ts'

export const selectors: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    if (
      input.next >= 0 &&
      NEXT_SELECTOR.test(String.fromCharCode(input.next)) &&
      SELECTOR_BOUNDARY.test(String.fromCharCode(input.peek(-1)))
    ) {
      input.acceptToken(terms.descendant)
    }
  },
  { contextual: true },
)
