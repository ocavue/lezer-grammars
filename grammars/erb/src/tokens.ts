import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { EQUALS, GREATER, HASH, LESS, MINUS, PERCENT } from './unicode.ts'

function char(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isOpen(input: InputStream, offset: number): boolean {
  return char(input, offset) === LESS && char(input, offset + 1) === PERCENT
}

function closeLength(input: InputStream, offset: number): number {
  if (char(input, offset) === PERCENT && char(input, offset + 1) === GREATER) return 2
  if (
    char(input, offset) === MINUS &&
    char(input, offset + 1) === PERCENT &&
    char(input, offset + 2) === GREATER
  ) {
    return 3
  }
  return 0
}

function isEscapedClose(input: InputStream, offset: number): boolean {
  return (
    char(input, offset) === PERCENT &&
    char(input, offset + 1) === PERCENT &&
    char(input, offset + 2) === GREATER
  )
}

function codeLength(input: InputStream): number {
  let length = 0
  while (char(input, length) >= 0) {
    if (isEscapedClose(input, length)) length += 3
    else if (closeLength(input, length) > 0) return length
    else length++
  }
  return length
}

function openLength(input: InputStream): number {
  const next = char(input, 2)
  if (next === EQUALS) return char(input, 3) === EQUALS ? 4 : 3
  if (next === MINUS) return 3
  return 2
}

export const tagTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next < 0) return
    const close = closeLength(input, 0)
    if (close > 0 && stack.canShift(terms.TagClose)) {
      input.acceptToken(terms.TagClose, close)
      return
    }
    if (stack.canShift(terms.Code)) {
      const length = codeLength(input)
      if (length > 0) input.acceptToken(terms.Code, length)
      return
    }
    if (!stack.canShift(terms.Text)) return
    if (isOpen(input, 0)) {
      const next = char(input, 2)
      if (next === PERCENT) {
        input.acceptToken(terms.LiteralTag, 3)
      } else if (next === HASH) {
        const length = codeLength(input)
        input.acceptToken(terms.Comment, length + closeLength(input, length))
      } else {
        input.acceptToken(terms.TagOpen, openLength(input))
      }
      return
    }
    let length = 1
    while (char(input, length) >= 0 && !isOpen(input, length)) length++
    input.acceptToken(terms.Text, length)
  },
  { contextual: true },
)
