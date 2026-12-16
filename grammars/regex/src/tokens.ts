import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  CARET,
  COLON,
  HYPHEN,
  LEFT_SQUARE_BRACKET,
  LINE_FEED,
  RIGHT_SQUARE_BRACKET,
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

function closesInside(input: InputStream): boolean {
  let depth = 2
  for (let offset = 1; ; offset++) {
    const next = peek(input, offset)
    if (next < 0 || next === LINE_FEED) return false
    if (next === BACKSLASH) {
      offset++
    } else if (next === LEFT_SQUARE_BRACKET) {
      depth++
    } else if (next === RIGHT_SQUARE_BRACKET) {
      depth--
      if (depth === 0) return true
    }
  }
}

export const nestedClassTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (peek(input, 0) !== LEFT_SQUARE_BRACKET || peek(input, 1) === COLON) return
    if (!stack.canShift(terms.bracketCharacter)) return
    if (!closesInside(input)) {
      input.acceptToken(terms.bracketCharacter, 1)
    } else if (peek(input, 1) === CARET) {
      input.acceptToken(terms.nestedOpenNegated, 2)
    } else {
      input.acceptToken(terms.nestedOpen, 1)
    }
  },
  { contextual: true },
)
