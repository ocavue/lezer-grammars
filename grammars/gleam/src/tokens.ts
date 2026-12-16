import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  DOT,
  MINUS,
  LOWER_A,
  LOWER_Z,
  NEWLINE,
  NINE,
  SLASH,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isLower(char: number): boolean {
  return char >= LOWER_A && char <= LOWER_Z
}

function isUpper(char: number): boolean {
  return char >= UPPER_A && char <= UPPER_Z
}

function isDigit(char: number): boolean {
  return char >= ZERO && char <= NINE
}

function isNameChar(char: number): boolean {
  return isLower(char) || char === UNDERSCORE || isDigit(char)
}

export const commentTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== SLASH || peek(input, 1) !== SLASH) return
  let slashes = 2
  while (peek(input, slashes) === SLASH) slashes++
  let length = slashes
  while (peek(input, length) !== NEWLINE && peek(input, length) !== -1) length++
  const term = slashes >= 4 ? terms.ModuleComment : slashes === 3 ? terms.DocComment : terms.Comment
  input.acceptToken(term, length)
})

export const moduleTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (!isLower(input.next) || isNameChar(peek(input, -1))) return
  let length = 1
  while (isNameChar(peek(input, length))) length++
  if (peek(input, length) === DOT && isUpper(peek(input, length + 1))) {
    input.acceptToken(terms.ModuleName, length)
  }
})

export const negativeTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== MINUS || !isDigit(peek(input, 1))) return
  const before = peek(input, -1)
  if (isNameChar(before) || isUpper(before)) return
  input.acceptToken(terms.NegativeSign, 1)
})
