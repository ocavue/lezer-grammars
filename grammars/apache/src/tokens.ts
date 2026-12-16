import { ExternalTokenizer } from '@lezer/lr'
import type { InputStream, Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  ANGLE_CLOSE,
  BACKSLASH,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARRIAGE_RETURN,
  HASH,
  NEWLINE,
  SPACE,
  TAB,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB
}

function isLineEnd(char: number): boolean {
  return char < 0 || char === NEWLINE || char === CARRIAGE_RETURN
}

function isContinuation(input: InputStream, offset: number): boolean {
  if (peek(input, offset) !== BACKSLASH) return false
  const next = peek(input, offset + 1)
  return next === NEWLINE || (next === CARRIAGE_RETURN && peek(input, offset + 2) === NEWLINE)
}

function isTagEnd(input: InputStream, offset: number): boolean {
  if (peek(input, offset) !== ANGLE_CLOSE) return false
  let next = offset + 1
  while (isSpace(peek(input, next))) next++
  return isLineEnd(peek(input, next))
}

export function specializeDirective(value: unknown, _stack: unknown): number {
  if (typeof value !== 'string') return -1
  const name = value.toLowerCase()
  if (name === 'rewriterule') return terms.rewriteRuleName
  return name === 'rewritecond' ? terms.rewriteCondName : -1
}

export function specializeText(value: unknown, stack: unknown): number {
  if (typeof value !== 'string') return -1
  if (/^\d+$/.test(value)) return terms.Number
  const lower = value.toLowerCase()
  if (lower === 'on' || lower === 'off') return terms.Boolean
  if (/^!?-[a-z]+$/.test(lower) && (stack as Stack).canShift(terms.TestOperator)) {
    return terms.TestOperator
  }
  return -1
}

export const commentTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== HASH) return
  for (let offset = -1; ; offset--) {
    const before = peek(input, offset)
    if (isLineEnd(before)) break
    if (!isSpace(before)) return
  }
  let length = 1
  while (true) {
    if (isContinuation(input, length)) {
      length += peek(input, length + 1) === CARRIAGE_RETURN ? 3 : 2
      continue
    }
    if (isLineEnd(peek(input, length))) break
    length++
  }
  input.acceptToken(terms.Comment, length)
})

export const concatTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const before = peek(input, -1)
    if (isSpace(before) || isLineEnd(before)) return
    const next = input.next
    if (isSpace(next) || isLineEnd(next) || isContinuation(input, 0)) return
    if (isTagEnd(input, 0) && stack.canShift(terms.tagEnd)) return
    if (stack.canShift(terms.concat)) input.acceptToken(terms.concat)
  },
  { contextual: true },
)

export const flagsTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== BRACKET_OPEN || !stack.canShift(terms.flagsOpen)) return
    let offset = 1
    while (peek(input, offset) !== BRACKET_CLOSE) {
      const char = peek(input, offset)
      if (isSpace(char) || isLineEnd(char)) return
      offset++
    }
    const after = peek(input, offset + 1)
    if (!isSpace(after) && !isLineEnd(after) && !isContinuation(input, offset + 1)) return
    input.acceptToken(terms.flagsOpen, 1)
  },
  { contextual: true },
)

export const tagEndTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (isTagEnd(input, 0) && stack.canShift(terms.tagEnd)) input.acceptToken(terms.tagEnd, 1)
  },
  { contextual: true },
)
