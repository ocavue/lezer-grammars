import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  HASH,
  OPEN_BRACKET,
  CLOSE_BRACKET,
  SINGLE_QUOTE,
  DOUBLE_QUOTE,
  BACKSLASH,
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

function skipAttribute(input: InputStream, pos: number): number {
  let depth = 1
  pos += 2
  while (depth > 0) {
    pos = skipTrivia(input, pos)
    const ch = input.peek(pos++)
    if (ch < 0) return -1
    if (ch === OPEN_BRACKET) depth++
    else if (ch === CLOSE_BRACKET) depth--
    else if (ch === SINGLE_QUOTE || ch === DOUBLE_QUOTE) {
      while (true) {
        const next = input.peek(pos++)
        if (next === ch) break
        if (next < 0 || next === LF || next === CR) return -1
        if (next === BACKSLASH) pos++
      }
    }
  }
  return pos
}

const modifier = /^(?:final|readonly|abstract|Abstract|async|public|private|protected|static)$/

function startsDeclaration(input: InputStream): boolean {
  let pos = skipTrivia(input, 0)
  while (input.peek(pos) === HASH && input.peek(pos + 1) === OPEN_BRACKET) {
    pos = skipAttribute(input, pos)
    if (pos < 0) return false
    pos = skipTrivia(input, pos)
  }
  let word = wordAt(input, pos)
  while (modifier.test(word)) {
    pos = skipTrivia(input, pos + word.length)
    word = wordAt(input, pos)
  }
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
