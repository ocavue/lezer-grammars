import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  DOT,
  LOWER_A,
  LOWER_E,
  LOWER_Z,
  MINUS,
  NINE,
  PLUS,
  UNDERSCORE,
  UPPER_A,
  UPPER_E,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

function digit(code: number): boolean {
  return code >= ZERO && code <= NINE
}

function nameStart(code: number): boolean {
  return (
    code === UNDERSCORE ||
    (code >= UPPER_A && code <= UPPER_Z) ||
    (code >= LOWER_A && code <= LOWER_Z)
  )
}

function exponentHasSuffix(input: InputStream, offset: number): boolean {
  const marker = input.peek(offset)
  if (marker !== LOWER_E && marker !== UPPER_E) return false
  offset++
  const sign = input.peek(offset)
  if (sign === PLUS || sign === MINUS) offset++
  if (!digit(input.peek(offset))) return true
  while (digit(input.peek(offset))) offset++
  return nameStart(input.peek(offset))
}

export const decimals: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (!digit(input.next)) return
  while (digit(input.next)) input.advance()
  if (input.next !== DOT) {
    if (exponentHasSuffix(input, 0)) {
      while (nameStart(input.next) || digit(input.next)) input.advance()
      input.acceptToken(terms.exponentName)
    }
    return
  }
  let offset = 1
  while (digit(input.peek(offset))) offset++
  if (exponentHasSuffix(input, offset)) {
    input.acceptToken(terms.decimalPart)
    return
  }
  const next = input.peek(1)
  if (offset > 1 || nameStart(next) || (next === DOT && input.peek(2) !== DOT)) return
  input.advance()
  input.acceptToken(terms.decimalPart)
})
