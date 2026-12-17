import { trackNestingWith, type Nested } from '@lezer-grammars/nesting'
import type { InputStream } from '@lezer/lr'
import { type ContextTracker, ExternalTokenizer } from '@lezer/lr'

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
  DIGIT_NINE,
  DIGIT_ZERO,
  DOT,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
  LOWERCASE_A,
  LOWERCASE_Z,
  LESS_THAN,
  EQUALS,
  BACKSLASH,
  FUNCTION,
  OPERATORS,
  PERCENT,
  PAREN_CLOSE,
  PAREN_OPEN,
  SINGLE_QUOTE,
  SPACE,
  TAB,
  UPPERCASE_R,
} from './unicode.ts'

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

function isNameStart(char: number): boolean {
  return (
    (char >= UPPERCASE_A && char <= UPPERCASE_Z) ||
    (char >= LOWERCASE_A && char <= LOWERCASE_Z) ||
    char === DOT ||
    char > NO_BREAK_SPACE
  )
}

function isNameChar(char: number): boolean {
  return (char >= DIGIT_ZERO && char <= DIGIT_NINE) || isNameStart(char) || char === UNDERSCORE
}

function isElseNext(input: InputStream): boolean {
  let offset = 0
  while (true) {
    const char = input.peek(offset)
    if (isSpace(char)) {
      offset++
    } else if (char === HASH) {
      while (input.peek(offset) >= 0 && input.peek(offset) !== NEWLINE) offset++
    } else {
      break
    }
  }
  for (let index = 0; index < ELSE.length; index++) {
    if (input.peek(offset + index) !== ELSE.charCodeAt(index)) return false
  }
  return !isNameChar(input.peek(offset + ELSE.length))
}

export const newlineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    let length = 0
    if (input.next === CARRIAGE_RETURN && input.peek(1) === NEWLINE) length = 2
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
  const quote = input.peek(1)
  if (quote !== DOUBLE_QUOTE && quote !== SINGLE_QUOTE) return
  let offset = 2
  while (input.peek(offset) === DASH) offset++
  const dashes = offset - 2
  const close = closingOf(input.peek(offset))
  if (close < 0) return
  offset++
  while (true) {
    const char = input.peek(offset)
    if (char < 0) return input.acceptToken(terms.RawString, offset)
    offset++
    if (char !== close) continue
    let end = offset
    while (end - offset < dashes && input.peek(end) === DASH) end++
    if (end - offset === dashes && input.peek(end) === quote) {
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
    while (offset < operator.length && input.peek(offset) === operator.charCodeAt(offset)) offset++
    if (offset === operator.length) return index + 1
  }
  return 0
}

export const trackOperator: ContextTracker<Nested<number>> = trackNestingWith<number>(
  {
    openers: ['(', '[', '{', '[['],
    closers: [')', ']', '}'],
    doubleOpeners: ['[['],
    recovery: true,
  },
  {
    start: 0,
    shift: (context, term, _stack, input) => {
      if (term === terms.newline) return 0
      if (term === terms.Comment || isSpace(input.next)) return context
      return readOperator(input)
    },
    reuse: () => 0,
    hash: (context) => context,
  },
)

function matchWord(input: InputStream, offset: number, word: string): boolean {
  for (let index = 0; index < word.length; index++) {
    if (input.peek(offset + index) !== word.charCodeAt(index)) return false
  }
  return true
}

function skipInlineSpace(input: InputStream, offset: number): number {
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  return offset
}

export const functionNameTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!isNameStart(input.next) || !stack.canShift(terms.functionName)) return
    let length = 1
    while (isNameChar(input.peek(length))) length++
    let offset = skipInlineSpace(input, length)
    if (input.peek(offset) === LESS_THAN && input.peek(offset + 1) === DASH) offset += 2
    else if (matchWord(input, offset, '<<-')) offset += 3
    else if (input.peek(offset) === EQUALS && input.peek(offset + 1) !== EQUALS) offset += 1
    else return
    while (isSpace(input.peek(offset))) offset++
    const isFunction =
      input.peek(offset) === BACKSLASH ||
      (matchWord(input, offset, FUNCTION) && !isNameChar(input.peek(offset + FUNCTION.length)))
    if (isFunction) input.acceptToken(terms.functionName, length)
  },
  { contextual: true },
)
