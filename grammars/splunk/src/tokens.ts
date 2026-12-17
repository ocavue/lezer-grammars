import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { ASTERISK, SLASH, SPACE, PIPE, COMMA, RIGHT_PAREN, RIGHT_BRACKET } from './unicode.ts'

function beforeLogicOp(input: InputStream, offset: number): boolean {
  let text = ''
  for (let i = 0; i < 5; i++) {
    const code = input.peek(offset + i)
    if (code < 0) break
    text += String.fromCharCode(code)
  }
  return /^(?:AND|OR|NOT|XOR|IN|LIKE)(?![\w.\u{80}-\u{FFFF}:])/u.test(text)
}

export const operators: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (
      input.next === SLASH &&
      stack.canShift(terms.Divide) &&
      (input.peek(-1) > SPACE || !stack.canShift(terms.Path))
    ) {
      input.acceptToken(terms.Divide, 1)
      return
    }
    if (input.next !== ASTERISK) return
    let offset = 1
    while (input.peek(offset) >= 0 && input.peek(offset) <= SPACE) offset++
    const next = input.peek(offset)
    const end =
      next < 0 ||
      next === PIPE ||
      next === COMMA ||
      next === RIGHT_PAREN ||
      next === RIGHT_BRACKET ||
      beforeLogicOp(input, offset)
    if ((end || offset > 1) && input.peek(-1) > SPACE && stack.canShift(terms.Suffix)) {
      input.acceptToken(terms.Suffix, 1)
    } else if (!end && stack.canShift(terms.Multiply)) {
      input.acceptToken(terms.Multiply, 1)
    } else {
      input.acceptToken(terms.Star, 1)
    }
  },
  { contextual: true },
)
