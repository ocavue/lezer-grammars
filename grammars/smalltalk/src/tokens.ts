import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { COLON, EQUALS } from './unicode.ts'

export const keyword: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (!/[a-z_]/i.test(String.fromCharCode(input.next))) return
  do {
    input.advance()
  } while (/\w/.test(String.fromCharCode(input.next)))
  if (input.next === COLON && input.peek(1) !== EQUALS) {
    input.advance()
    input.acceptToken(terms.Keyword)
  }
})
