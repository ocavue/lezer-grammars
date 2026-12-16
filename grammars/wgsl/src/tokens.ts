import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  BYTE_ORDER_MARK,
  COLON,
  DOT,
  EQUALS,
  EXCLAMATION,
  FIRST_NON_ASCII,
  GREATER,
  LEFT_BRACE,
  LEFT_BRACKET,
  LEFT_PAREN,
  LESS,
  LOWER_A,
  LOWER_E,
  LOWER_P,
  LOWER_Z,
  MINUS,
  NEWLINE,
  NINE,
  PIPE,
  PLUS,
  RIGHT_BRACKET,
  RIGHT_PAREN,
  SEMICOLON,
  SLASH,
  STAR,
  UNDERSCORE,
  UPPER_A,
  UPPER_E,
  UPPER_P,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isDigit(char: number): boolean {
  return char >= ZERO && char <= NINE
}

function isNameStart(char: number): boolean {
  return (
    char === UNDERSCORE ||
    (char >= UPPER_A && char <= UPPER_Z) ||
    (char >= LOWER_A && char <= LOWER_Z) ||
    (char >= FIRST_NON_ASCII && char !== BYTE_ORDER_MARK)
  )
}

function isNameChar(char: number): boolean {
  return isNameStart(char) || isDigit(char)
}

function isExponent(char: number): boolean {
  return char === LOWER_E || char === UPPER_E || char === LOWER_P || char === UPPER_P
}

function skipBlockComment(input: InputStream, offset: number): number {
  let depth = 1
  offset += 2
  while (depth > 0) {
    const char = peek(input, offset)
    if (char === -1) return offset
    if (char === SLASH && peek(input, offset + 1) === STAR) {
      depth++
      offset += 2
    } else if (char === STAR && peek(input, offset + 1) === SLASH) {
      depth--
      offset += 2
    } else {
      offset++
    }
  }
  return offset
}

function skipLineComment(input: InputStream, offset: number): number {
  while (peek(input, offset) !== NEWLINE && peek(input, offset) !== -1) offset++
  return offset
}

export const commentTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== SLASH) return
  const second = peek(input, 1)
  if (second === SLASH) input.acceptToken(terms.LineComment, skipLineComment(input, 2))
  else if (second === STAR) input.acceptToken(terms.BlockComment, skipBlockComment(input, 0))
})

function dropPending(pending: number[], depth: number): void {
  while (pending.length > 0 && pending.at(-1) === depth) pending.pop()
}

function isTemplateList(input: InputStream): boolean {
  const pending = [0]
  let depth = 0
  let afterName = false
  let offset = 1
  while (true) {
    const char = peek(input, offset)
    const next = peek(input, offset + 1)
    if (char === -1) return false
    if (char === SLASH && next === SLASH) {
      offset = skipLineComment(input, offset)
      continue
    }
    if (char === SLASH && next === STAR) {
      offset = skipBlockComment(input, offset)
      continue
    }
    if (char <= 32) {
      offset++
      continue
    }
    if (isNameStart(char)) {
      while (isNameChar(peek(input, offset))) offset++
      afterName = true
      continue
    }
    if (isDigit(char) || (char === DOT && isDigit(next))) {
      while (isNameChar(peek(input, offset)) || peek(input, offset) === DOT) {
        const sign = peek(input, offset + 1)
        offset += isExponent(peek(input, offset)) && (sign === PLUS || sign === MINUS) ? 2 : 1
      }
      afterName = false
      continue
    }
    const wasName = afterName
    afterName = false
    switch (char) {
      case LESS: {
        if (next === LESS || next === EQUALS) offset += 2
        else {
          if (wasName) pending.push(depth)
          offset++
        }
        break
      }
      case GREATER: {
        if (pending.at(-1) === depth) {
          pending.pop()
          if (pending.length === 0) return true
          offset++
        } else {
          offset += next === EQUALS ? 2 : 1
        }
        break
      }
      case LEFT_PAREN:
      case LEFT_BRACKET: {
        depth++
        offset++
        break
      }
      case RIGHT_PAREN:
      case RIGHT_BRACKET: {
        if (depth === 0) return false
        dropPending(pending, depth)
        depth--
        offset++
        break
      }
      case EXCLAMATION: {
        offset += next === EQUALS ? 2 : 1
        break
      }
      case EQUALS: {
        if (next !== EQUALS) return false
        offset += 2
        break
      }
      case SEMICOLON:
      case LEFT_BRACE:
      case COLON: {
        return false
      }
      case AMPERSAND:
      case PIPE: {
        if (next === char) {
          dropPending(pending, depth)
          if (pending.length === 0) return false
          offset += 2
        } else {
          offset++
        }
        break
      }
      default: {
        offset++
      }
    }
  }
}

export const templateTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === GREATER) {
      if (stack.canShift(terms.templateClose)) input.acceptToken(terms.templateClose, 1)
    } else if (input.next === LESS) {
      const next = peek(input, 1)
      if (next === LESS || next === EQUALS) return
      if (stack.canShift(terms.templateOpen) && isTemplateList(input)) {
        input.acceptToken(terms.templateOpen, 1)
      }
    }
  },
  { contextual: true },
)
