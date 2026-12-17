import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  WHITESPACE,
  UPPERCASE_A,
  UPPERCASE_Z,
  LOWERCASE_A,
  LOWERCASE_Z,
  NON_ASCII_START,
  DIGIT_0,
  DIGIT_9,
  LOWERCASE_F,
  UPPERCASE_F,
  SPACE,
  COLON,
  BANG,
  EQUALS,
  PAREN_OPEN,
  UNDERSCORE,
  BRACKET_OPEN,
  DASH,
  PERIOD,
  HASH,
  PERCENT,
  AMPERSAND,
  BACKSLASH,
  NEWLINE,
  ASTERISK,
  DOLLAR,
  PAREN_CLOSE,
} from './unicode.ts'

function isAlpha(ch: number): boolean {
  return (
    (ch >= UPPERCASE_A && ch <= UPPERCASE_Z) ||
    (ch >= LOWERCASE_A && ch <= LOWERCASE_Z) ||
    ch >= NON_ASCII_START
  )
}

function isDigit(ch: number): boolean {
  return ch >= DIGIT_0 && ch <= DIGIT_9
}

function isHex(ch: number): boolean {
  return (
    isDigit(ch) ||
    (ch >= LOWERCASE_A && ch <= LOWERCASE_F) ||
    (ch >= UPPERCASE_A && ch <= UPPERCASE_F)
  )
}

function identifierTokens(id: number, varName: number, callee: number) {
  return (input: InputStream, stack: Stack) => {
    const variable = input.next === DOLLAR && input.peek(1) !== PAREN_OPEN
    if (variable) input.advance()
    for (let inside = false, dashes = 0, i = 0; ; i++) {
      const { next } = input
      if (next === DOLLAR && input.peek(1) === PAREN_OPEN) {
        input.advance(2)
        while (
          isAlpha(input.next) ||
          isDigit(input.next) ||
          input.next === DASH ||
          input.next === UNDERSCORE
        )
          input.advance()
        if (input.next !== PAREN_CLOSE) return
        input.advance()
        inside = true
      } else if (isAlpha(next) || next == DASH || next == UNDERSCORE || (inside && isDigit(next))) {
        if (!inside && (next != DASH || i > 0)) inside = true
        if (dashes === i && next == DASH) dashes++
        input.advance()
      } else if (next == BACKSLASH && input.peek(1) != NEWLINE) {
        input.advance()
        if (isHex(input.next)) {
          do {
            input.advance()
          } while (isHex(input.next))
          if (input.next == SPACE) input.advance()
        } else if (input.next > -1) {
          input.advance()
        }
        inside = true
      } else {
        if (inside)
          input.acceptToken(
            variable || (dashes >= 2 && stack.canShift(varName))
              ? varName
              : next == PAREN_OPEN
                ? callee
                : id,
          )
        break
      }
    }
  }
}

export const identifiers: ExternalTokenizer = new ExternalTokenizer(
  identifierTokens(terms.identifier, terms.VariableName, terms.callee),
  { contextual: true },
)
export const queryIdentifiers: ExternalTokenizer = new ExternalTokenizer(
  identifierTokens(terms.queryIdentifier, terms.queryVariableName, terms.QueryCallee),
  { contextual: true },
)

export const descendant: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (WHITESPACE.includes(input.peek(-1))) {
    const { next } = input
    if (
      isAlpha(next) ||
      next == UNDERSCORE ||
      next == HASH ||
      (next === DOLLAR && input.peek(1) === PAREN_OPEN) ||
      next == PERIOD ||
      next == ASTERISK ||
      next == BRACKET_OPEN ||
      (next == COLON && (isAlpha(input.peek(1)) || input.peek(1) === DASH)) ||
      next == DASH ||
      next == PERCENT ||
      next == AMPERSAND
    )
      input.acceptToken(terms.descendantOp)
  }
})

export const unitToken: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (!WHITESPACE.includes(input.peek(-1))) {
    const { next } = input
    if (next == PERCENT) {
      input.advance()
      input.acceptToken(terms.Unit)
    }
    if (isAlpha(next)) {
      do {
        input.advance()
      } while (isAlpha(input.next) || isDigit(input.next))
      input.acceptToken(terms.Unit)
    }
  }
})

export function hashColor(name: unknown, _stack: unknown): number {
  if (typeof name !== 'string') return -1
  const l = name.length
  return (l == 4 || l == 5 || l == 7 || l == 9) && /^#[a-f\d]+$/i.test(name)
    ? terms.hashNameColor
    : -1
}

export const flag: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === BANG && input.peek(1) !== EQUALS) input.acceptToken(terms.bang, 1)
})
