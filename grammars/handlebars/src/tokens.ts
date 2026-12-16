import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  BANG,
  BRACE_CLOSE,
  BRACE_OPEN,
  DASH,
  DIGIT_0,
  DIGIT_9,
  DOT,
  LOWERCASE_A,
  LOWERCASE_S,
  NEWLINE,
  PIPE,
  SLASH,
  SPACE,
  TAB,
  CARRIAGE_RETURN,
  TILDE,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(code: number): boolean {
  return code === SPACE || code === TAB || code === NEWLINE || code === CARRIAGE_RETURN
}

function isDigit(code: number): boolean {
  return code >= DIGIT_0 && code <= DIGIT_9
}

function isMustacheClose(input: InputStream, offset: number): boolean {
  return peek(input, offset) === BRACE_CLOSE && peek(input, offset + 1) === BRACE_CLOSE
}

function readComment(input: InputStream, start: number): number {
  const long = peek(input, start) === DASH && peek(input, start + 1) === DASH
  let pos = long ? start + 2 : start
  while (true) {
    const next = peek(input, pos)
    if (next < 0) return pos
    if (long) {
      if (next === DASH && peek(input, pos + 1) === DASH) {
        const after = peek(input, pos + 2) === TILDE ? pos + 3 : pos + 2
        if (isMustacheClose(input, after)) return after + 2
      }
    } else if (isMustacheClose(input, pos)) {
      return pos + 2
    }
    pos++
  }
}

function readOpen(input: InputStream): void {
  let braces = 2
  while (braces < 4 && peek(input, braces) === BRACE_OPEN) braces++
  if (braces === 4) {
    input.acceptToken(terms.rawOpen, 4)
    return
  }
  if (braces === 3) {
    input.acceptToken(terms.tripleOpen, peek(input, 3) === TILDE ? 4 : 3)
    return
  }
  const size = peek(input, 2) === TILDE ? 3 : 2
  if (size === 3 && peek(input, 3) === BRACE_OPEN) {
    input.acceptToken(terms.tripleOpen, 4)
  } else if (peek(input, size) === BANG) {
    input.acceptToken(terms.Comment, readComment(input, size + 1))
  } else {
    input.acceptToken(terms.open, size)
  }
}

export const base: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  while (true) {
    const next = peek(input, 0)
    if (next < 0) break
    if (next === BRACE_OPEN && peek(input, 1) === BRACE_OPEN) {
      const escaped = peek(input, -1) === BACKSLASH && peek(input, -2) !== BACKSLASH
      if (!escaped) {
        if (input.pos > start) break
        readOpen(input)
        return
      }
      input.advance()
    }
    input.advance()
  }
  if (input.pos > start) input.acceptToken(terms.Text)
})

export const raw: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  while (true) {
    const next = peek(input, 0)
    if (next < 0) break
    if (
      next === BRACE_OPEN &&
      peek(input, 1) === BRACE_OPEN &&
      peek(input, 2) === BRACE_OPEN &&
      peek(input, 3) === BRACE_OPEN &&
      peek(input, 4) === SLASH
    ) {
      if (input.pos > start) break
      input.acceptToken(terms.rawEndOpen, 4)
      return
    }
    input.advance()
    if (next === NEWLINE) break
  }
  if (input.pos > start) input.acceptToken(terms.rawText)
})

export const close: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.rawClose)) {
      let braces = 0
      while (braces < 4 && peek(input, braces) === BRACE_CLOSE) braces++
      if (braces === 4) input.acceptToken(terms.rawClose, 4)
      return
    }
    const tilde = peek(input, 0) === TILDE ? 1 : 0
    if (stack.canShift(terms.tripleClose)) {
      if (peek(input, 0) === BRACE_CLOSE && peek(input, 1) === TILDE && isMustacheClose(input, 2)) {
        input.acceptToken(terms.tripleClose, 4)
      } else if (peek(input, tilde) === BRACE_CLOSE && isMustacheClose(input, tilde + 1)) {
        input.acceptToken(terms.tripleClose, tilde + 3)
      }
      return
    }
    if (stack.canShift(terms.mustacheClose) && isMustacheClose(input, tilde)) {
      input.acceptToken(terms.mustacheClose, tilde + 2)
    }
  },
  { contextual: true },
)

export const pathTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = peek(input, 0)
    if (next === DOT || next === SLASH) {
      if (!isSpace(peek(input, -1)) && stack.canShift(terms.pathSeparator)) {
        input.acceptToken(terms.pathSeparator, 1)
      }
      return
    }
    if (isDigit(next) && stack.canShift(terms.numericSegment)) {
      let pos = 1
      while (isDigit(peek(input, pos))) pos++
      const after = peek(input, pos)
      const afterSeparator = peek(input, -1) === DOT || peek(input, -1) === SLASH
      if (afterSeparator || after === SLASH || (after === DOT && !isDigit(peek(input, pos + 1)))) {
        input.acceptToken(terms.numericSegment, pos)
      }
      return
    }
    if (next !== LOWERCASE_A || peek(input, 1) !== LOWERCASE_S || !isSpace(peek(input, 2))) return
    let pos = 3
    while (isSpace(peek(input, pos))) pos++
    if (peek(input, pos) === PIPE && stack.canShift(terms.asKeyword)) {
      input.acceptToken(terms.asKeyword, 2)
    }
  },
  { contextual: true },
)
