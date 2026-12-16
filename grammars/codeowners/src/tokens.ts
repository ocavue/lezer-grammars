import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  CARET,
  CARRIAGE_RETURN,
  CLOSE_BRACKET,
  DIGIT_0,
  DIGIT_9,
  NEWLINE,
  OPEN_BRACKET,
  SPACE,
  TAB,
} from './unicode.ts'

function isLineEnd(char: number): boolean {
  return char === -1 || char === NEWLINE || char === CARRIAGE_RETURN
}

function isDigit(char: number): boolean {
  return char >= DIGIT_0 && char <= DIGIT_9
}

function closeBracketEnd(input: InputStream, start: number, digitsOnly: boolean): number {
  if (input.peek(start) !== OPEN_BRACKET) return -1
  let offset = start + 1
  while (true) {
    const char = input.peek(offset)
    if (isLineEnd(char)) return -1
    if (char === CLOSE_BRACKET) break
    if (digitsOnly && !isDigit(char)) return -1
    offset++
  }
  if (offset === start + 1) return -1
  return offset + 1
}

function isSectionHeader(input: InputStream, start: number): boolean {
  let end = closeBracketEnd(input, start, false)
  if (end === -1) return false
  if (input.peek(end) === OPEN_BRACKET) {
    end = closeBracketEnd(input, end, true)
    if (end === -1) return false
  }
  const next = input.peek(end)
  return isLineEnd(next) || next === SPACE || next === TAB
}

export const sectionTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input: InputStream, stack: Stack) => {
    const previous = input.peek(-1)
    const atLineStart = previous === -1 || previous === NEWLINE
    if (atLineStart && input.next === CARET) {
      if (isSectionHeader(input, 1)) input.acceptToken(terms.Optional, 1)
      return
    }
    if (input.next !== OPEN_BRACKET) return
    if (!atLineStart && !(previous === CARET && stack.canShift(terms.sectionOpen))) return
    if (isSectionHeader(input, 0)) input.acceptToken(terms.sectionOpen, 1)
  },
  { contextual: true },
)
