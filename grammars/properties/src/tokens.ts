import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  CARRIAGE_RETURN,
  COLON,
  DIGIT_NINE,
  DIGIT_ZERO,
  EQUALS,
  EXCLAMATION,
  FORM_FEED,
  HASH,
  LOWERCASE_A,
  LOWERCASE_F,
  LOWERCASE_U,
  NEWLINE,
  SPACE,
  TAB,
  UPPERCASE_A,
  UPPERCASE_F,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isNewline(c: number): boolean {
  return c === NEWLINE || c === CARRIAGE_RETURN
}

function isSpace(c: number): boolean {
  return c === SPACE || c === TAB || c === FORM_FEED
}

function isHex(c: number): boolean {
  return (
    (c >= DIGIT_ZERO && c <= DIGIT_NINE) ||
    (c >= UPPERCASE_A && c <= UPPERCASE_F) ||
    (c >= LOWERCASE_A && c <= LOWERCASE_F)
  )
}

function isKeyEnd(c: number): boolean {
  return c < 0 || isNewline(c) || isSpace(c) || c === EQUALS || c === COLON || c === BACKSLASH
}

function newlineLength(input: InputStream, offset: number): number {
  const c = peek(input, offset)
  if (c === CARRIAGE_RETURN) return peek(input, offset + 1) === NEWLINE ? 2 : 1
  return c === NEWLINE ? 1 : 0
}

function continuationLength(input: InputStream, offset: number): number {
  if (peek(input, offset) !== BACKSLASH) return 0
  if (peek(input, offset + 1) < 0) return 1
  const length = newlineLength(input, offset + 1)
  if (length === 0) return 0
  let end = offset + 1 + length
  while (isSpace(peek(input, end))) end++
  return end - offset
}

function escapeLength(input: InputStream): number {
  const next = peek(input, 1)
  if (next < 0 || isNewline(next)) return 0
  if (next !== LOWERCASE_U) return 2
  for (let i = 2; i < 6; i++) {
    if (!isHex(peek(input, i))) return 0
  }
  return 6
}

function gapLength(input: InputStream): number {
  let end = 0
  while (true) {
    if (isSpace(peek(input, end))) {
      end++
      continue
    }
    const continuation = continuationLength(input, end)
    if (continuation === 0) return end
    end += continuation
  }
}

function lineLength(input: InputStream, start: number, stopAtBackslash: boolean): number {
  let end = start
  while (true) {
    const c = peek(input, end)
    if (c < 0 || isNewline(c) || (stopAtBackslash && c === BACKSLASH)) return end
    end++
  }
}

export const propertiesTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const c = peek(input, 0)
  if (c < 0) return
  if (isNewline(c)) {
    if (stack.canShift(terms.newline)) input.acceptToken(terms.newline, newlineLength(input, 0))
    return
  }
  if (isSpace(c) && stack.canShift(terms.indent)) {
    let end = 1
    while (isSpace(peek(input, end))) end++
    input.acceptToken(terms.indent, end)
    return
  }
  if ((c === HASH || c === EXCLAMATION) && stack.canShift(terms.Comment)) {
    input.acceptToken(terms.Comment, lineLength(input, 1, false))
    return
  }
  const inKey = stack.canShift(terms.keyText)
  if (c === BACKSLASH) {
    const continuation = continuationLength(input, 0)
    if (continuation > 0) {
      if (!inKey && stack.canShift(terms.gap)) input.acceptToken(terms.gap, gapLength(input))
      else if (stack.canShift(terms.LineContinuation))
        input.acceptToken(terms.LineContinuation, continuation)
      return
    }
    const escape = escapeLength(input)
    if (escape > 0 && stack.canShift(terms.Escape)) input.acceptToken(terms.Escape, escape)
    return
  }
  if (isSpace(c) && stack.canShift(terms.gap)) {
    input.acceptToken(terms.gap, gapLength(input))
    return
  }
  if ((c === EQUALS || c === COLON) && stack.canShift(terms.equals)) {
    input.acceptToken(c === EQUALS ? terms.equals : terms.colon, 1)
    return
  }
  if (inKey) {
    let end = 1
    while (!isKeyEnd(peek(input, end))) end++
    input.acceptToken(terms.keyText, end)
    return
  }
  if (stack.canShift(terms.valueText))
    input.acceptToken(terms.valueText, lineLength(input, 1, true))
})
