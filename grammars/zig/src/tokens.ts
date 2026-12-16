import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AT,
  BACKSLASH,
  CARRIAGE_RETURN,
  COLON,
  DOUBLE_QUOTE,
  EXCLAMATION,
  LEFT_BRACE,
  LOWER_A,
  LOWER_Z,
  NEWLINE,
  NINE,
  SLASH,
  SPACE,
  TAB,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

const labeledKeywords = new Set(['while', 'for', 'inline', 'switch'])

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isNameStart(char: number): boolean {
  return (
    char === UNDERSCORE ||
    (char >= UPPER_A && char <= UPPER_Z) ||
    (char >= LOWER_A && char <= LOWER_Z)
  )
}

function isNameChar(char: number): boolean {
  return isNameStart(char) || (char >= ZERO && char <= NINE)
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || char === NEWLINE || char === CARRIAGE_RETURN
}

function skipSpace(input: InputStream, offset: number): number {
  while (isSpace(peek(input, offset))) offset++
  return offset
}

function readName(input: InputStream, offset: number): string {
  let name = ''
  while (isNameChar(peek(input, offset))) {
    name += String.fromCharCode(peek(input, offset))
    offset++
  }
  return name
}

const loopKeywords = new Set(['while', 'for'])

export const labelTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (input.next === COLON) {
    if (stack.canShift(terms.labelColon)) input.acceptToken(terms.labelColon, 1)
    return
  }
  if (input.next === AT && peek(input, 1) === DOUBLE_QUOTE) {
    if (stack.canShift(terms.Label)) acceptLabel(input, quotedLength(input))
    return
  }
  if (!isNameStart(input.next)) return
  const name = readName(input, 0)
  if (name === 'inline') {
    const next = readName(input, skipSpace(input, name.length))
    if (!loopKeywords.has(next) && stack.canShift(terms.prongInline)) {
      input.acceptToken(terms.prongInline, name.length)
    }
    return
  }
  if (stack.canShift(terms.Label)) acceptLabel(input, name.length)
})

function quotedLength(input: InputStream): number {
  let offset = 2
  while (true) {
    const char = peek(input, offset)
    if (char === -1 || char === NEWLINE) return 0
    if (char === BACKSLASH) offset += 2
    else if (char === DOUBLE_QUOTE) return offset + 1
    else offset++
  }
}

function acceptLabel(input: InputStream, length: number): void {
  if (length === 0 || peek(input, length) !== COLON) return
  const offset = skipSpace(input, length + 1)
  if (peek(input, offset) !== LEFT_BRACE && !labeledKeywords.has(readName(input, offset))) return
  input.acceptToken(terms.Label, length + 1)
}

const primitiveTypes = new Set([
  'usize',
  'isize',
  'bool',
  'void',
  'type',
  'anyerror',
  'anyopaque',
  'anytype',
  'noreturn',
  'comptime_int',
  'comptime_float',
  'c_char',
  'c_short',
  'c_ushort',
  'c_int',
  'c_uint',
  'c_long',
  'c_ulong',
  'c_longlong',
  'c_ulonglong',
  'c_longdouble',
  'f16',
  'f32',
  'f64',
  'f80',
  'f128',
])

const integerType = /^[ui](?:0|[1-9]\d*)$/

export function extendPrimitive(name: unknown, _stack: unknown): number {
  if (typeof name !== 'string') return -1
  return primitiveTypes.has(name) || integerType.test(name) ? terms.PrimitiveType : -1
}

export const commentTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== SLASH || peek(input, 1) !== SLASH) return
  const third = peek(input, 2)
  const doc = third === EXCLAMATION || (third === SLASH && peek(input, 3) !== SLASH)
  let length = 2
  while (peek(input, length) !== NEWLINE && peek(input, length) !== -1) length++
  input.acceptToken(doc ? terms.DocComment : terms.LineComment, length)
})
