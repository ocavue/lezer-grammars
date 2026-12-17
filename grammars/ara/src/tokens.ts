import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { GREATER, EQUAL, TYPE, AS, DOLLAR } from './unicode.ts'

function afterWord(input: InputStream, word: string, start = 0): number {
  for (let i = 0; i < word.length; i++) if (input.peek(start + i) !== word.charCodeAt(i)) return -1
  let pos = word.length
  while (/\s/.test(String.fromCharCode(input.peek(start + pos)))) pos++
  return pos === word.length ? -1 : input.peek(start + pos)
}

export const operators: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === GREATER) {
      if (stack.canShift(terms.typeEnd)) {
        input.advance()
        input.acceptToken(terms.typeEnd)
      } else if (
        input.peek(1) === GREATER &&
        input.peek(2) !== EQUAL &&
        stack.canShift(terms.RightShift)
      ) {
        input.advance(2)
        input.acceptToken(terms.RightShift)
      }
    } else if (
      input.next === AS.charCodeAt(0) &&
      stack.canShift(terms.bindingAs) &&
      afterWord(input, AS) === DOLLAR
    ) {
      input.advance(AS.length)
      input.acceptToken(terms.bindingAs)
    } else if (stack.canShift(terms.missingType)) {
      let pos = 0
      while (/\s/.test(String.fromCharCode(input.peek(pos)))) pos++
      if (!/[a-z_]/i.test(String.fromCharCode(afterWord(input, TYPE, pos)))) return
      input.acceptToken(terms.missingType)
    }
  },
  { contextual: true },
)
