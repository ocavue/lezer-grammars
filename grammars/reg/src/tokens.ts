import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CR, LF, SEMICOLON, SPACE, TAB } from './unicode.ts'

export const continuation: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== CR && input.next !== LF) return
  let next = input.advance()
  while (next === SPACE || next === TAB || next === CR || next === LF) {
    next = input.advance()
  }
  if (next === SEMICOLON) {
    input.acceptToken(terms.commentLine)
  } else if (/^[\da-f]{2}$/i.test(String.fromCharCode(next, input.peek(1)))) {
    input.acceptToken(terms.continuedLine)
  }
})
