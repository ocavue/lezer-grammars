import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  CARET,
  CARRIAGE_RETURN,
  COLON,
  HYPHEN,
  LEFT_SQUARE_BRACKET,
  LINE_FEED,
  RIGHT_PARENTHESIS,
  RIGHT_SQUARE_BRACKET,
  SPACE,
  TAB,
  VERTICAL_LINE,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

export const rangeDashTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (peek(input, 0) !== HYPHEN) return
    const after = peek(input, 1)
    if (after < 0 || after === RIGHT_SQUARE_BRACKET || after === HYPHEN) return
    if (!stack.canShift(terms.rangeDash)) return
    input.acceptToken(terms.rangeDash, 1)
  },
  { contextual: true },
)

const MAX_SCAN_CHARS = 256

function isAsciiLetter(code: number): boolean {
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122)
}

function isPosixClass(input: InputStream): boolean {
  let offset = 2
  if (peek(input, offset) === CARET) offset++
  const start = offset
  while (isAsciiLetter(peek(input, offset))) offset++
  return (
    offset > start &&
    peek(input, offset) === COLON &&
    peek(input, offset + 1) === RIGHT_SQUARE_BRACKET
  )
}

function closesInside(input: InputStream): boolean {
  let depth = 2
  for (let offset = 1; offset < MAX_SCAN_CHARS; offset++) {
    const next = peek(input, offset)
    if (next < 0 || next === LINE_FEED || next === CARRIAGE_RETURN) return false
    if (next === BACKSLASH) {
      offset++
    } else if (next === LEFT_SQUARE_BRACKET) {
      depth++
    } else if (next === RIGHT_SQUARE_BRACKET) {
      depth--
      if (depth === 0) return true
    }
  }
  return false
}

export const nestedClassTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (peek(input, 0) !== LEFT_SQUARE_BRACKET) return
    if (!stack.canShift(terms.bracketCharacter)) return
    const colon = peek(input, 1) === COLON
    if (colon && isPosixClass(input) && stack.canShift(terms.PosixClass)) return
    if (colon || !closesInside(input)) {
      input.acceptToken(terms.bracketCharacter, 1)
    } else if (peek(input, 1) === CARET) {
      input.acceptToken(terms.nestedOpenNegated, 2)
    } else {
      input.acceptToken(terms.nestedOpen, 1)
    }
  },
  { contextual: true },
)

export const continuationTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = peek(input, 0)
    let length = 1
    if (first === CARRIAGE_RETURN && peek(input, 1) === LINE_FEED) length = 2
    else if (first !== LINE_FEED && first !== CARRIAGE_RETURN) return
    const after = peek(input, length)
    if (
      after !== SPACE &&
      after !== TAB &&
      after !== RIGHT_PARENTHESIS &&
      after !== VERTICAL_LINE &&
      after !== RIGHT_SQUARE_BRACKET
    ) {
      return
    }
    if (!stack.canShift(terms.continuation)) return
    input.acceptToken(terms.continuation, length)
  },
  { contextual: true },
)
