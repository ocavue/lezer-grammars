import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  DOT,
  ZERO,
  NINE,
  UNDERSCORE,
  SLASH,
  COLON,
  CR,
  LF,
  QUOTE,
  HASH,
  APOSTROPHE,
  OPEN,
  CLOSE,
  AT,
  BACKSLASH,
} from './unicode.ts'

function quoted(input: InputStream, hashes: number, quote: number, width: number): boolean {
  input.advance(hashes + width)
  while (input.next >= 0) {
    if (width === 1 && input.next === LF) return false
    if (input.next === BACKSLASH && !hashes) {
      input.advance()
      if (input.peek(0) < 0 || (width === 1 && input.peek(0) === LF)) return false
    } else if (input.next === quote) {
      let end = 1
      while (end < width && input.peek(end) === quote) end++
      if (end === width) {
        while (end < width + hashes && input.peek(end) === HASH) end++
        if (end === width + hashes) {
          input.advance(end)
          return true
        }
      }
    }
    input.advance()
  }
  return false
}

export const scan: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next >= ZERO && input.next <= NINE) {
      while ((input.next >= ZERO && input.next <= NINE) || input.next === UNDERSCORE)
        input.advance()
      if (input.peek(0) === DOT && input.peek(1) === DOT && input.peek(2) === DOT)
        input.acceptToken(terms.beforeEllipsis)
      return
    }
    if (input.next === LF) {
      if (input.peek(1) !== COLON && stack.canShift(terms.newline)) {
        input.advance()
        input.acceptToken(terms.newline)
      }
      return
    }
    if (input.next === AT) {
      input.advance()
      while (input.peek(0) >= 0 && /[\w$]/.test(String.fromCharCode(input.peek(0)))) input.advance()
      if (input.peek(0) !== OPEN) return
      let depth = 0
      do {
        const ch = input.peek(0)
        if (ch < 0) return
        if (ch === QUOTE || ch === APOSTROPHE) {
          if (!quoted(input, 0, ch, 1)) return
          continue
        }
        if (ch === SLASH && input.peek(1) === SLASH) {
          while (input.peek(0) >= 0 && input.peek(0) !== LF) input.advance()
          continue
        }
        if (ch === OPEN) depth++
        if (ch === CLOSE) depth--
        input.advance()
      } while (depth)
      input.acceptToken(terms.Attribute)
      return
    }
    let hashes = 0
    while (input.peek(hashes) === HASH) hashes++
    const quote = input.peek(hashes)
    if (quote !== QUOTE && quote !== APOSTROPHE) return
    const width =
      input.peek(hashes + 1) === quote &&
      input.peek(hashes + 2) === quote &&
      (input.peek(hashes + 3) === LF || input.peek(hashes + 3) === CR)
        ? 3
        : 1
    if (!hashes && width === 1 && quote === QUOTE) return
    if (quoted(input, hashes, quote, width))
      input.acceptToken(quote === QUOTE ? terms.RawString : terms.Bytes)
  },
  { contextual: true },
)
