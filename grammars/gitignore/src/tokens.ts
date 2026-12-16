import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CARRIAGE_RETURN, EXCLAMATION_MARK, HASH, NEWLINE } from './unicode.ts'

function isLineEnd(input: InputStream): boolean {
  const next = input.next
  return next === -1 || next === NEWLINE || next === CARRIAGE_RETURN
}

export const lineStartTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  const previous = input.peek(-1)
  if (previous !== -1 && previous !== NEWLINE) return
  if (input.next === EXCLAMATION_MARK) {
    input.acceptToken(terms.Negation, 1)
    return
  }
  if (input.next !== HASH) return
  while (!isLineEnd(input)) {
    input.advance()
  }
  input.acceptToken(terms.Comment)
})
