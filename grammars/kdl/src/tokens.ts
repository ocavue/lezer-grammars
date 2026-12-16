import { ExternalTokenizer, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  SPACE,
  ENTRY_START,
  BACKSLASH,
  HASH,
  LOWER_R,
  NEWLINE,
  QUOTE,
  SLASH,
  STAR,
} from './unicode.ts'

export const eof: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    if (input.next < 0) input.acceptToken(terms.end)
  },
  { contextual: true },
)

export const literals: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (input.next === SLASH && input.peek(1) === STAR) {
    input.advance(2)
    let depth = 1
    while (input.peek(0) >= 0) {
      if (input.peek(0) === SLASH && input.peek(1) === STAR) {
        input.advance(2)
        depth++
      } else if (input.peek(0) === STAR && input.peek(1) === SLASH) {
        input.advance(2)
        if (--depth === 0) break
      } else {
        input.advance()
      }
    }
    input.acceptToken(terms.BlockComment)
    return
  }

  const legacy = input.next === LOWER_R
  const prefix = legacy ? 1 : 0
  let hashes = 0
  while (input.peek(prefix + hashes) === HASH) hashes++
  if (input.peek(prefix + hashes) !== QUOTE) return
  input.advance(prefix + hashes + 1)
  const multiline = !legacy && input.next === QUOTE && input.peek(1) === QUOTE
  if (multiline) input.advance(2)
  const quotes = multiline ? 3 : 1
  while (input.peek(0) >= 0) {
    if (input.peek(0) === QUOTE) {
      let i = 1
      while (i < quotes && input.peek(i) === QUOTE) i++
      if (i === quotes) {
        while (i < quotes + hashes && input.peek(i) === HASH) i++
      }
      if (i === quotes + hashes) {
        input.acceptToken(terms.quoted, i)
        return
      }
    }
    if (
      !legacy &&
      !multiline &&
      !stack.dialectEnabled(terms.Dialect_v1) &&
      NEWLINE.test(String.fromCharCode(input.peek(0)))
    )
      break
    if (!legacy && !hashes && input.peek(0) === BACKSLASH) {
      if (input.advance() < 0) break
      if (SPACE.test(String.fromCharCode(input.peek(0)))) {
        while (SPACE.test(String.fromCharCode(input.peek(0)))) input.advance()
        continue
      }
    }
    input.advance()
  }
  input.acceptToken(terms.unclosed)
})

export const boundary: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    if (input.next < 0 || !ENTRY_START.test(String.fromCharCode(input.next))) return
    const previous = input.peek(-1)
    if (previous === SLASH || SPACE.test(String.fromCharCode(previous)))
      input.acceptToken(terms.gap)
  },
  { contextual: true },
)

export function specialize(value: unknown, stack: unknown): number {
  switch (value) {
    case 'true':
    case 'false':
      return terms.booleanWord
    case 'null':
      return terms.nullWord
    case 'inf':
    case 'nan':
    case '-inf':
      return (stack as Stack).dialectEnabled(terms.Dialect_v1) ? terms.legacyWord : terms.reserved
    default:
      return -1
  }
}
