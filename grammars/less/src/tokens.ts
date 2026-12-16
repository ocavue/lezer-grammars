// Ported from https://github.com/codemirror/lang-less/blob/a07c8335e6094ec8ebf297c37d27f1fdbfacfc9c/src/tokens.ts#L1-L41

import { ExternalTokenizer } from '@lezer/lr'

import { descendantOp, openArgList, Unit } from './parser.gen.terms.ts'
import {
  BRACKET_OPEN,
  COLON,
  DASH,
  DIGIT_0,
  DIGIT_9,
  HASH,
  LOWERCASE_A,
  LOWERCASE_Z,
  PAREN_OPEN,
  PERCENT,
  PERIOD,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
} from './unicode.ts'

const space = [
  9, 10, 11, 12, 13, 32, 133, 160, 5760, 8192, 8193, 8194, 8195, 8196, 8197, 8198, 8199, 8200, 8201,
  8202, 8232, 8233, 8239, 8287, 12288,
]

function isAlpha(ch: number): boolean {
  return (
    (ch >= UPPERCASE_A && ch <= UPPERCASE_Z) ||
    (ch >= LOWERCASE_A && ch <= LOWERCASE_Z) ||
    ch >= 161
  )
}

function isDigit(ch: number): boolean {
  return ch >= DIGIT_0 && ch <= DIGIT_9
}

export const argList: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next == PAREN_OPEN) {
    const prev = input.peek(-1)
    if (isAlpha(prev) || isDigit(prev) || prev == UNDERSCORE || prev == DASH) {
      input.acceptToken(openArgList, 1)
    }
  }
})

export const descendant: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (space.includes(input.peek(-1))) {
    const { next } = input
    if (
      isAlpha(next) ||
      next == UNDERSCORE ||
      next == HASH ||
      next == PERIOD ||
      next == BRACKET_OPEN ||
      next == COLON ||
      next == DASH
    ) {
      input.acceptToken(descendantOp)
    }
  }
})

export const unitToken: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (!space.includes(input.peek(-1))) {
    const { next } = input
    if (next == PERCENT) {
      input.advance()
      input.acceptToken(Unit)
    }
    if (isAlpha(next)) {
      do {
        input.advance()
      } while (isAlpha(input.next))
      input.acceptToken(Unit)
    }
  }
})
