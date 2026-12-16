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
  DOUBLE_QUOTE,
  HASH,
  DASH,
  DIGIT_NINE,
  DIGIT_ZERO,
  LOWERCASE_A,
  LOWERCASE_Z,
  NEWLINE,
  PAREN_OPEN,
  SPACE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
} from './unicode.ts'

function lineBreakLength(input: InputStream, offset: number): number {
  const char = input.peek(offset)
  if (char === NEWLINE) return 1
  if (char === CARRIAGE_RETURN && input.peek(offset + 1) === NEWLINE) return 2
  return 0
}

function isTextChar(input: InputStream, offset: number): boolean {
  const char: number = input.peek(offset)
  if (char === -1 || char === NEWLINE || char === BRACE_OPEN || char === BRACE_CLOSE) return false
  return !(char === CARRIAGE_RETURN && input.peek(offset + 1) === NEWLINE)
}

function scanText(input: InputStream, offset: number): number {
  let end = offset
  while (isTextChar(input, end)) end++
  if (input.peek(end) !== BRACE_OPEN && input.peek(end) !== BRACE_CLOSE) {
    while (end > offset && input.peek(end - 1) === SPACE) end--
  }
  return end
}

function isUppercase(char: number): boolean {
  return char >= UPPERCASE_A && char <= UPPERCASE_Z
}

function isLetter(char: number): boolean {
  return isUppercase(char) || (char >= LOWERCASE_A && char <= LOWERCASE_Z)
}

function isIdentifierChar(char: number): boolean {
  return (
    isLetter(char) ||
    (char >= DIGIT_ZERO && char <= DIGIT_NINE) ||
    char === UNDERSCORE ||
    char === DASH
  )
}

function readFunctionName(input: InputStream): void {
  let end = 0
  while (true) {
    const char = input.peek(end)
    if (!isIdentifierChar(char)) break
    if (!isUppercase(char) && (end === 0 || isLetter(char))) return
    end++
  }
  let offset = end
  while (true) {
    const char = input.peek(offset)
    if (char === SPACE || char === NEWLINE || char === CARRIAGE_RETURN) offset++
    else break
  }
  if (input.peek(offset) === PAREN_OPEN) input.acceptToken(terms.FunctionName, end)
}

function isAtLineStart(input: InputStream): boolean {
  let offset = -1
  while (input.peek(offset) === SPACE) offset--
  const char = input.peek(offset)
  return char === NEWLINE || char === -1
}

function readComment(input: InputStream): void {
  let hashes = 0
  while (input.peek(hashes) === HASH) hashes++
  if (hashes > 3) return
  const after = input.peek(hashes)
  if (after !== SPACE && lineBreakLength(input, hashes) === 0 && after !== -1) return
  const token =
    hashes === 1 ? terms.Comment : hashes === 2 ? terms.GroupComment : terms.ResourceComment
  let end = hashes
  while (lineBreakLength(input, end) === 0 && input.peek(end) !== -1) end++
  input.acceptToken(token, end)
}

export const lineTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = input.peek(0)
    const previous = input.peek(-1)
    if (
      first === HASH &&
      (previous === -1 || previous === NEWLINE) &&
      stack.canShift(terms.Comment)
    ) {
      readComment(input)
      return
    }
    if (stack.canShift(terms.stringEnd)) {
      if (first === DOUBLE_QUOTE) input.acceptToken(terms.stringEnd, 1)
      else if (first === -1 || lineBreakLength(input, 0) > 0) input.acceptToken(terms.stringEnd, 0)
      return
    }
    if (isUppercase(first) && stack.canShift(terms.FunctionName)) {
      readFunctionName(input)
      return
    }
    if (first === BRACKET_OPEN || first === ASTERISK || first === BRACE_CLOSE) {
      const token =
        first === BRACKET_OPEN
          ? terms.variantBracket
          : first === ASTERISK
            ? terms.defaultStar
            : terms.selectEnd
      if (stack.canShift(token) && isAtLineStart(input)) {
        input.acceptToken(token, 1)
        return
      }
    }
    const canText = stack.canShift(terms.Text)
    const breakLength = lineBreakLength(input, 0)
    if (breakLength === 0) {
      if (!canText || !isTextChar(input, 0) || isAtLineStart(input)) return
      const end = scanText(input, 0)
      let offset = 0
      while (offset < end && input.peek(offset) === SPACE) offset++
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
      while (input.peek(offset) === SPACE) {
        offset++
        indent++
      }
    }
    const char = input.peek(offset)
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

export const placeableBreaks: ExternalTokenizer = new ExternalTokenizer((input) => {
  let offset = 0
  let indent = 0
  while (true) {
    const length = lineBreakLength(input, offset)
    if (length === 0) break
    offset += length
    indent = 0
    while (input.peek(offset) === SPACE) {
      offset++
      indent++
    }
  }
  if (offset === 0) return
  const char = input.peek(offset)
  const isEntryStart = indent === 0 && (char === HASH || char === DASH || isLetter(char))
  if (!isEntryStart) input.acceptToken(terms.placeableBreak, offset)
})
