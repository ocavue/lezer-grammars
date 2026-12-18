import type { InputStream } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BRACKET_CLOSE,
  BACKTICK,
  BACKSLASH,
  BRACE_OPEN,
  LOWER_U,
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

export const contents: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === BRACE_OPEN && peek(input, 1) !== BRACE_OPEN) {
    input.advance()
    input.acceptToken(terms.interpolationOpen)
    return
  }
  let length = 0
  while (true) {
    const next = peek(input, length)
    if (
      next < 0 ||
      next === BACKTICK ||
      next === BRACE_OPEN ||
      next === NEWLINE ||
      next === CARRIAGE_RETURN
    )
      break
    length++
    if (next === BACKSLASH && peek(input, length) >= 0) {
      if (peek(input, length) === LOWER_U && peek(input, length + 1) === BRACE_OPEN) length++
      length++
    }
  }
  if (length) {
    input.advance(length)
    input.acceptToken(terms.StringContent)
  }
})

export const recovery: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(end, _term, stack, input) {
    return end === input.pos && stack.pos > end ? stack.pos : -1
  },
  reuse(end, _node, stack, input) {
    return end === input.pos ? stack.pos : -1
  },
  hash: (end) => Number(end < 0) * 0x10000,
})
