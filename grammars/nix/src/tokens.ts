import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  BRACE_CLOSE,
  BRACE_OPEN,
  COLON,
  DASH,
  DIGIT_NINE,
  DIGIT_ZERO,
  DOLLAR,
  DOT,
  DOUBLE_QUOTE,
  GREATER_THAN,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_Z,
  NEWLINE,
  PLUS,
  SINGLE_QUOTE,
  SLASH,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isPathChar(ch: number): boolean {
  return (
    (ch >= LOWERCASE_A && ch <= LOWERCASE_Z) ||
    (ch >= UPPERCASE_A && ch <= UPPERCASE_Z) ||
    (ch >= DIGIT_ZERO && ch <= DIGIT_NINE) ||
    ch === DOT ||
    ch === UNDERSCORE ||
    ch === DASH ||
    ch === PLUS
  )
}

function isLetter(ch: number): boolean {
  return (ch >= LOWERCASE_A && ch <= LOWERCASE_Z) || (ch >= UPPERCASE_A && ch <= UPPERCASE_Z)
}

const uriChars = new Set("%/?:@&=+$,-_.!~*'")

function isUriChar(ch: number): boolean {
  return (
    isLetter(ch) || (ch >= DIGIT_ZERO && ch <= DIGIT_NINE) || uriChars.has(String.fromCharCode(ch))
  )
}

function readUri(input: InputStream, colon: number): number {
  for (let i = 1; i < colon; i++) {
    if (peek(input, i) === UNDERSCORE) return 0
  }
  let i = colon + 1
  while (isUriChar(peek(input, i))) i++
  return i > colon + 1 ? i : 0
}

function isInterpolationAt(input: InputStream, offset: number): boolean {
  return peek(input, offset) === DOLLAR && peek(input, offset + 1) === BRACE_OPEN
}

function readSearchPath(input: InputStream): number {
  let i = 1
  if (!isPathChar(peek(input, i))) return 0
  while (true) {
    while (isPathChar(peek(input, i))) i++
    const ch = peek(input, i)
    if (ch === GREATER_THAN) return i + 1
    if (ch !== SLASH || !isPathChar(peek(input, i + 1))) return 0
    i++
  }
}

export const pathTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = peek(input, 0)
    if (stack.canShift(terms.pathFragment) && peek(input, -1) === BRACE_CLOSE) {
      let i = 0
      while (isPathChar(peek(input, i)) || peek(input, i) === SLASH) i++
      if (i > 0) input.acceptToken(terms.pathFragment, i)
      return
    }
    if (!stack.canShift(terms.pathLiteral) || isPathChar(peek(input, -1))) return
    if (first === LESS_THAN) {
      const end = readSearchPath(input)
      if (end > 0) input.acceptToken(terms.SearchPath, end)
      return
    }
    let i = 0
    if (first === TILDE) {
      if (peek(input, 1) !== SLASH) return
      i = 1
    } else {
      while (isPathChar(peek(input, i))) i++
      if (peek(input, i) === COLON && isLetter(first)) {
        const end = readUri(input, i)
        if (end > 0) input.acceptToken(terms.URI, end)
        return
      }
    }
    let segments = 0
    let openSegment = false
    while (peek(input, i) === SLASH) {
      if (isPathChar(peek(input, i + 1))) {
        i++
        while (isPathChar(peek(input, i))) i++
        segments++
      } else if (isInterpolationAt(input, i + 1)) {
        i++
        openSegment = true
        break
      } else {
        break
      }
    }
    if (isInterpolationAt(input, i) && (segments > 0 || openSegment)) {
      input.acceptToken(terms.pathStart, i)
    } else if (segments > 0 && !openSegment) {
      input.acceptToken(terms.pathLiteral, i)
    }
  },
  { contextual: true },
)

export const stringTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.stringContent)) {
      readDoubleQuoted(input)
    } else if (stack.canShift(terms.indentedContent)) {
      readIndented(input)
    }
  },
  { contextual: true },
)

function readDoubleQuoted(input: InputStream): void {
  if (peek(input, 0) === BACKSLASH) {
    if (peek(input, 1) >= 0) input.acceptToken(terms.Escape, 2)
    return
  }
  let i = 0
  while (true) {
    const ch = peek(input, i)
    if (ch < 0 || ch === DOUBLE_QUOTE || ch === BACKSLASH) break
    if (ch === NEWLINE) {
      i++
      break
    }
    if (ch === DOLLAR) {
      const next = peek(input, i + 1)
      if (next === BRACE_OPEN) break
      i += next === DOLLAR ? 2 : 1
      continue
    }
    i++
  }
  if (i > 0) input.acceptToken(terms.stringContent, i)
}

function readIndented(input: InputStream): void {
  if (peek(input, 0) === SINGLE_QUOTE && peek(input, 1) === SINGLE_QUOTE) {
    const next = peek(input, 2)
    if (next === SINGLE_QUOTE || next === DOLLAR) {
      input.acceptToken(terms.Escape, 3)
    } else if (next === BACKSLASH && peek(input, 3) >= 0) {
      input.acceptToken(terms.Escape, 4)
    }
    return
  }
  let i = 0
  while (true) {
    const ch = peek(input, i)
    if (ch < 0) break
    if (ch === NEWLINE) {
      i++
      break
    }
    if (ch === SINGLE_QUOTE && peek(input, i + 1) === SINGLE_QUOTE) break
    if (ch === DOLLAR) {
      const next = peek(input, i + 1)
      if (next === BRACE_OPEN) break
      i += next === DOLLAR ? 2 : 1
      continue
    }
    i++
  }
  if (i > 0) input.acceptToken(terms.indentedContent, i)
}
