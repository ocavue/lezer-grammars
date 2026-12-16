import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { DOT, LOWER_A, LOWER_Z, NINE, UNDERSCORE, UPPER_A, UPPER_Z, ZERO } from './unicode.ts'

function digit(code: number): boolean {
  return code >= ZERO && code <= NINE
}

export const decimals: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (!digit(input.next)) return
  while (digit(input.next)) input.advance()
  if (input.next !== DOT) return
  const next = input.peek(1)
  if (next === DOT && input.peek(2) !== DOT) return
  if (
    digit(next) ||
    next === UNDERSCORE ||
    (next >= UPPER_A && next <= UPPER_Z) ||
    (next >= LOWER_A && next <= LOWER_Z)
  )
    return
  input.advance()
  input.acceptToken(terms.trailingReal)
})
