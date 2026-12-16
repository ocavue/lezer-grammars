import type { InputStream } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  BYTE_ORDER_MARK,
  CARRIAGE_RETURN,
  DASH,
  DOUBLE_QUOTE,
  ELSE,
  FORM_FEED,
  HASH,
  LOWERCASE_R,
  NEWLINE,
  NO_BREAK_SPACE,
  OPERATORS,
  PERCENT,
  PAREN_CLOSE,
  PAREN_OPEN,
  SINGLE_QUOTE,
  SPACE,
  TAB,
  UPPERCASE_R,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(char: number): boolean {
  return (
    char === SPACE ||
    char === TAB ||
    char === FORM_FEED ||
    char === NEWLINE ||
    char === CARRIAGE_RETURN ||
    char === NO_BREAK_SPACE ||
    char === BYTE_ORDER_MARK
  )
}

function isNameChar(char: number): boolean {
  return (
    (char >= 48 && char <= 57) ||
    (char >= 65 && char <= 90) ||
    (char >= 97 && char <= 122) ||
    char === 46 ||
    char === 95 ||
    char > 160
  )
}

function isElseNext(input: InputStream): boolean {
  let offset = 0
  while (true) {
    const char = peek(input, offset)
    if (isSpace(char)) {
      offset++
    } else if (char === HASH) {
      while (peek(input, offset) >= 0 && peek(input, offset) !== NEWLINE) offset++
    } else {
      break
    }
  }
  for (let index = 0; index < ELSE.length; index++) {
    if (peek(input, offset + index) !== ELSE.charCodeAt(index)) return false
  }
  return !isNameChar(peek(input, offset + ELSE.length))
}

export const newlineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    let length = 0
    if (input.next === CARRIAGE_RETURN && peek(input, 1) === NEWLINE) length = 2
    else if (input.next === NEWLINE) length = 1
    if (!length || !stack.canShift(terms.newline)) return
    if (stack.canShift(terms.braceClose) && isElseNext(input)) return
    input.acceptToken(terms.newline, length)
  },
  { contextual: true },
)

function closingOf(char: number): number {
  if (char === PAREN_OPEN) return PAREN_CLOSE
  if (char === BRACKET_OPEN) return BRACKET_CLOSE
  if (char === BRACE_OPEN) return BRACE_CLOSE
  return -1
}

export const rawStringTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== LOWERCASE_R && input.next !== UPPERCASE_R) return
  const quote = peek(input, 1)
  if (quote !== DOUBLE_QUOTE && quote !== SINGLE_QUOTE) return
  let offset = 2
  while (peek(input, offset) === DASH) offset++
  const dashes = offset - 2
  const close = closingOf(peek(input, offset))
  if (close < 0) return
  offset++
  while (true) {
    const char = peek(input, offset)
    if (char < 0) return input.acceptToken(terms.RawString, offset)
    offset++
    if (char !== close) continue
    let end = offset
    while (end - offset < dashes && peek(input, end) === DASH) end++
    if (end - offset === dashes && peek(input, end) === quote) {
      return input.acceptToken(terms.RawString, end + 1)
    }
  }
})

const DOTS_PATTERN = /^\.\.(?:\.|\d+)$/

export function specializeDots(value: unknown, _stack: unknown): number {
  return typeof value === 'string' && DOTS_PATTERN.test(value) ? terms.dots : -1
}

function readOperator(input: InputStream): number {
  if (input.next === PERCENT) return OPERATORS.length + 1
  for (let index = 0; index < OPERATORS.length; index++) {
    const operator = OPERATORS[index]
    let offset = 0
    while (offset < operator.length && peek(input, offset) === operator.charCodeAt(offset)) offset++
    if (offset === operator.length) return index + 1
  }
  return 0
}

export const trackOperator: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift: (context, term, _stack, input) => {
    if (term === terms.newline) return 0
    if (term === terms.Comment || isSpace(input.next)) return context
    return readOperator(input)
  },
  reuse: () => 0,
  hash: (context) => context,
})
