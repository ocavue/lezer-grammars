import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  GREATER,
  EQUAL,
  AS,
  DOLLAR,
  ZERO,
  NINE,
  UNDERSCORE,
  DOT,
  SLASH,
  STAR,
  CR,
  LF,
} from './unicode.ts'

function digit(code: number): boolean {
  return code >= ZERO && code <= NINE
}

export const rangeNumber: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (!digit(input.next)) return
  let end = 1
  while (digit(input.peek(end)) || (input.peek(end) === UNDERSCORE && digit(input.peek(end + 1))))
    end++
  if (input.peek(end) === DOT && input.peek(end + 1) === DOT) {
    input.advance(end)
    input.acceptToken(terms.rangeStart)
  }
})

function skipTrivia(input: InputStream, pos: number): number {
  while (true) {
    const ch = input.peek(pos)
    if (/\s/.test(String.fromCharCode(ch))) pos++
    else if (ch === SLASH && input.peek(pos + 1) === SLASH) {
      pos += 2
      while (input.peek(pos) !== LF && input.peek(pos) !== CR && input.peek(pos) >= 0) pos++
    } else if (ch === SLASH && input.peek(pos + 1) === STAR) {
      pos += 2
      while (input.peek(pos) !== STAR || input.peek(pos + 1) !== SLASH) {
        if (input.peek(pos) < 0) return pos
        pos++
      }
      pos += 2
    } else return pos
  }
}

function wordAt(input: InputStream, start: number): string {
  let word = ''
  while (word.length <= 'namespace'.length) {
    const ch = String.fromCharCode(input.peek(start + word.length))
    if (!/[\w\\]/.test(ch)) break
    word += ch
  }
  return word
}

function startsDeclaration(input: InputStream): boolean {
  const pos = skipTrivia(input, 0)
  const word = wordAt(input, pos)
  if (!/^(?:type|class|enum|interface|function|const|namespace|use)$/.test(word)) return false
  const next = skipTrivia(input, pos + word.length)
  return /[a-z_]/i.test(String.fromCharCode(input.peek(next)))
}

const primitive =
  /^(?:void|never|bool|int|uint|i(?:8|16|32|64|128)|u(?:8|16|32)|float|f32|f64|string|object|mixed|nonnull|resource)$/i

export const contextualTokens: ExternalTokenizer = new ExternalTokenizer(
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
      wordAt(input, 0) === AS &&
      input.peek(skipTrivia(input, AS.length)) === DOLLAR
    ) {
      input.advance(AS.length)
      input.acceptToken(terms.bindingAs)
    } else if (stack.canShift(terms.missingValue) && startsDeclaration(input)) {
      input.acceptToken(terms.missingValue)
    } else if (stack.canShift(terms.primitive)) {
      const name = wordAt(input, 0)
      if (primitive.test(name)) {
        input.advance(name.length)
        input.acceptToken(terms.primitive)
      }
    }
  },
  { contextual: true },
)
