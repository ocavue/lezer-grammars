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

interface Delimiter {
  quote: number
  hashes: number
  width: number
}

function delimiter(input: InputStream): Delimiter | null {
  let hashes = 0
  while (input.peek(hashes) === HASH) hashes++
  const quote = input.peek(hashes)
  if (quote !== QUOTE && quote !== APOSTROPHE) return null
  const width =
    input.peek(hashes + 1) === quote &&
    input.peek(hashes + 2) === quote &&
    (input.peek(hashes + 3) === LF || input.peek(hashes + 3) === CR)
      ? 3
      : 1
  return { quote, hashes, width }
}

function matches(input: InputStream, offset: number, char: number, count: number): boolean {
  for (let i = 0; i < count; i++) {
    if (input.peek(offset + i) !== char) return false
  }
  return true
}

function balanced(input: InputStream, start: Delimiter | null): boolean {
  const frames = [start]
  input.advance(start ? start.hashes + start.width : 1)
  while (frames.length > 0) {
    const ch = input.next
    if (ch < 0) return false
    const frame = frames.at(-1)
    if (frame) {
      const { quote, hashes, width } = frame
      if (width === 1 && ch === LF) return false
      if (ch === BACKSLASH && matches(input, 1, HASH, hashes)) {
        input.advance(1 + hashes)
        const escaped = input.peek(0)
        if (escaped < 0 || (width === 1 && escaped === LF)) return false
        if (escaped === OPEN) frames.push(null)
      } else if (
        ch === quote &&
        matches(input, 0, quote, width) &&
        matches(input, width, HASH, hashes)
      ) {
        input.advance(width + hashes)
        frames.pop()
        continue
      }
    } else {
      if (ch === SLASH && input.peek(1) === SLASH) {
        while (input.peek(0) >= 0 && input.peek(0) !== LF) input.advance()
        continue
      }
      if (ch === OPEN) frames.push(null)
      if (ch === CLOSE) frames.pop()
      if (ch === HASH || ch === QUOTE || ch === APOSTROPHE) {
        const nested = delimiter(input)
        if (nested) {
          frames.push(nested)
          input.advance(nested.hashes + nested.width)
          continue
        }
      }
    }
    input.advance()
  }
  return true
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
      if (input.peek(0) === OPEN && balanced(input, null)) input.acceptToken(terms.Attribute)
      return
    }
    const start = delimiter(input)
    if (!start || (!start.hashes && start.width === 1 && start.quote === QUOTE)) return
    if (balanced(input, start))
      input.acceptToken(start.quote === QUOTE ? terms.RawString : terms.Bytes)
  },
  { contextual: true },
)
