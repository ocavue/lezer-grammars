import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARRIAGE_RETURN,
  DASH,
  EQUALS,
  HASH,
  NEWLINE,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function openingLevel(input: InputStream, offset: number): number {
  if (peek(input, offset) !== BRACKET_OPEN) return -1
  let level = 0
  while (peek(input, offset + 1 + level) === EQUALS) level++
  return peek(input, offset + 1 + level) === BRACKET_OPEN ? level : -1
}

function readLongBracket(input: InputStream, level: number): void {
  input.advance(level + 2)
  while (true) {
    const next = peek(input, 0)
    if (next < 0) return
    input.advance()
    if (next !== BRACKET_CLOSE) continue
    let count = 0
    while (peek(input, count) === EQUALS) count++
    if (count === level && peek(input, count) === BRACKET_CLOSE) {
      input.advance(level + 1)
      return
    }
  }
}

function readLine(input: InputStream): void {
  while (true) {
    const next = peek(input, 0)
    if (next < 0 || next === NEWLINE || next === CARRIAGE_RETURN) return
    input.advance()
  }
}

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.peek(-1) < 0 && peek(input, 0) === HASH) {
    readLine(input)
    input.acceptToken(terms.LineComment)
    return
  }
  if (peek(input, 0) !== DASH || peek(input, 1) !== DASH) return
  input.advance(2)
  const level = openingLevel(input, 0)
  if (level >= 0) {
    readLongBracket(input, level)
    input.acceptToken(terms.BlockComment)
    return
  }
  readLine(input)
  input.acceptToken(terms.LineComment)
})

export const longStrings: ExternalTokenizer = new ExternalTokenizer((input) => {
  const level = openingLevel(input, 0)
  if (level < 0) return
  readLongBracket(input, level)
  input.acceptToken(terms.longString)
})
