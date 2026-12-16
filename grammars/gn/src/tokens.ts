import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { EQUALS, MINUS, NINE, NUMBER_DELIMITERS, ZERO } from './unicode.ts'

function digit(code: number): boolean {
  return code >= ZERO && code <= NINE
}

export const numbers: ExternalTokenizer = new ExternalTokenizer((input) => {
  const signed = input.next === MINUS
  if (signed) {
    input.advance()
    if (!digit(input.next)) {
      if (input.next !== EQUALS) input.acceptToken(terms.minus)
      return
    }
  } else if (!digit(input.next) || digit(input.peek(-1))) {
    return
  }

  if (input.next === ZERO) {
    if (signed) return
    input.advance()
  } else {
    while (digit(input.next)) input.advance()
  }
  if (input.next < 0 || NUMBER_DELIMITERS.includes(String.fromCharCode(input.next))) {
    input.acceptToken(terms.Integer)
  }
})
