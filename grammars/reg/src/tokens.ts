import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CR, LF, SPACE, TAB } from './unicode.ts'

export const continuation: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== CR && input.next !== LF) return
  input.advance(input.next === CR && input.peek(1) === LF ? 2 : 1)
  let offset = 0
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  if (/^[\da-f]{2}$/i.test(String.fromCharCode(input.peek(offset), input.peek(offset + 1)))) {
    input.acceptToken(terms.continuedLine)
  }
})
