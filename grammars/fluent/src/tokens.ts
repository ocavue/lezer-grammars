import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  ASTERISK,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_OPEN,
  CARRIAGE_RETURN,
  DOT,
  HASH,
  NEWLINE,
  SPACE,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function lineBreakLength(input: InputStream, offset: number): number {
  const char = peek(input, offset)
  if (char === NEWLINE) return 1
  if (char === CARRIAGE_RETURN && peek(input, offset + 1) === NEWLINE) return 2
  return 0
}

function isTextChar(input: InputStream, offset: number): boolean {
  const char = peek(input, offset)
  if (char === -1 || char === NEWLINE || char === BRACE_OPEN || char === BRACE_CLOSE) return false
  return !(char === CARRIAGE_RETURN && peek(input, offset + 1) === NEWLINE)
}

function scanText(input: InputStream, offset: number): number {
  let end = offset
  while (isTextChar(input, end)) end++
  return end
}

function isAtLineStart(input: InputStream): boolean {
  let offset = -1
  while (peek(input, offset) === SPACE) offset--
  const char = peek(input, offset)
  return char === NEWLINE || char === -1
}

function readComment(input: InputStream): void {
  let hashes = 0
  while (peek(input, hashes) === HASH) hashes++
  if (hashes > 3) return
  const after = peek(input, hashes)
  if (after !== SPACE && lineBreakLength(input, hashes) === 0 && after !== -1) return
  const token =
    hashes === 1 ? terms.Comment : hashes === 2 ? terms.GroupComment : terms.ResourceComment
  let end = hashes
  while (lineBreakLength(input, end) === 0 && peek(input, end) !== -1) end++
  input.acceptToken(token, end)
}

export const lineTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = peek(input, 0)
    const previous = peek(input, -1)
    if (
      first === HASH &&
      (previous === -1 || previous === NEWLINE) &&
      stack.canShift(terms.Comment)
    ) {
      readComment(input)
      return
    }
    const canText = stack.canShift(terms.Text)
    const breakLength = lineBreakLength(input, 0)
    if (breakLength === 0) {
      if (!canText || !isTextChar(input, 0) || isAtLineStart(input)) return
      const end = scanText(input, 0)
      let offset = 0
      while (offset < end && peek(input, offset) === SPACE) offset++
      if (offset === end) return
      input.acceptToken(terms.Text, end)
      return
    }
    const canBlock = stack.canShift(terms.blockBreak)
    const canAttribute = stack.canShift(terms.attributeBreak)
    if (!canText && !canBlock && !canAttribute) return
    let offset = 0
    let indent = 0
    while (true) {
      const length = lineBreakLength(input, offset)
      if (length === 0) break
      offset += length
      indent = 0
      while (peek(input, offset) === SPACE) {
        offset++
        indent++
      }
    }
    const char = peek(input, offset)
    if (char === BRACE_OPEN) {
      if (canBlock) input.acceptToken(terms.blockBreak, offset)
    } else if (char === DOT) {
      if (canAttribute) input.acceptToken(terms.attributeBreak, offset)
    } else if (
      canText &&
      indent > 0 &&
      char !== BRACKET_OPEN &&
      char !== ASTERISK &&
      isTextChar(input, offset)
    ) {
      input.acceptToken(terms.Text, scanText(input, offset))
    }
  },
  { contextual: true },
)
