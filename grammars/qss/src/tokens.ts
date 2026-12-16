import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { NEXT_SELECTOR } from './unicode.ts'

export const selectors: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (!/\s/.test(String.fromCharCode(input.next))) return
  while (/\s/.test(String.fromCharCode(input.next))) input.advance()
  if (input.next >= 0 && NEXT_SELECTOR.test(String.fromCharCode(input.next)))
    input.acceptToken(terms.descendant)
})
