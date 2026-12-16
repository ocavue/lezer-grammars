import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AT,
  CARRIAGE_RETURN,
  CLOSE_PAREN,
  DOT,
  FORM_FEED,
  LOWER_A,
  LOWER_Z,
  MINUS,
  NEWLINE,
  NINE,
  PERCENT,
  QUOTE,
  SPACE,
  TAB,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isBlank(char: number): boolean {
  return char === SPACE || char === TAB || char === CARRIAGE_RETURN || char === FORM_FEED
}

function isNameChar(char: number): boolean {
  return (
    (char >= LOWER_A && char <= LOWER_Z) ||
    (char >= UPPER_A && char <= UPPER_Z) ||
    (char >= ZERO && char <= NINE) ||
    char === UNDERSCORE ||
    char === AT
  )
}

function isFormEnd(input: InputStream, offset: number): boolean {
  if (peek(input, offset) !== DOT) return false
  const next = peek(input, offset + 1)
  return next === -1 || next === NEWLINE || next === PERCENT || isBlank(next)
}

export const formEndTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (isFormEnd(input, 0)) {
      input.acceptToken(terms.formEnd, 1)
      return
    }
    if (input.next !== CLOSE_PAREN || !stack.canShift(terms.defineClose)) return
    let offset = 1
    while (isBlank(peek(input, offset)) || peek(input, offset) === NEWLINE) offset++
    if (isFormEnd(input, offset)) input.acceptToken(terms.defineClose, 1)
  },
  { contextual: true },
)

const attributeTerms = new Map<string, number>([
  ['spec', terms.specAttributeName],
  ['callback', terms.specAttributeName],
  ['type', terms.typeAttributeName],
  ['opaque', terms.typeAttributeName],
  ['nominal', terms.typeAttributeName],
  ['record', terms.recordAttributeName],
  ['define', terms.defineAttributeName],
])

export const attributeTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== MINUS || !stack.canShift(terms.attributeName)) return
    let length = 1
    while (isBlank(peek(input, length))) length++
    const first = peek(input, length)
    if (first < LOWER_A || first > LOWER_Z) return
    let name = ''
    while (isNameChar(peek(input, length))) {
      name += String.fromCodePoint(peek(input, length))
      length++
    }
    input.acceptToken(attributeTerms.get(name) ?? terms.attributeName, length)
  },
  { contextual: true },
)

export const tripleStringTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== QUOTE) return
  let quotes = 0
  while (peek(input, quotes) === QUOTE) quotes++
  if (quotes < 3) return
  let pos = quotes
  while (isBlank(peek(input, pos))) pos++
  if (peek(input, pos) !== NEWLINE) return
  while (true) {
    pos++
    while (isBlank(peek(input, pos))) pos++
    let count = 0
    while (count < quotes && peek(input, pos + count) === QUOTE) count++
    if (count === quotes) {
      input.acceptToken(terms.TripleString, pos + count)
      return
    }
    while (peek(input, pos) !== NEWLINE) {
      if (peek(input, pos) === -1) {
        input.acceptToken(terms.TripleString, pos)
        return
      }
      pos++
    }
  }
})
