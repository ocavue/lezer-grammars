import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  DOT,
  DOUBLE_QUOTE,
  LEFT_BRACE,
  LOWER_A,
  LOWER_B,
  LOWER_E,
  LOWER_F,
  LOWER_N,
  LOWER_R,
  LOWER_T,
  LOWER_U,
  LOWER_Z,
  MINUS,
  NINE,
  PLUS,
  RIGHT_BRACE,
  SLASH,
  UNDERSCORE,
  UPPER_A,
  UPPER_E,
  UPPER_F,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isDigit(char: number): boolean {
  return char >= ZERO && char <= NINE
}

function isNameStart(char: number): boolean {
  return (
    char === UNDERSCORE ||
    (char >= UPPER_A && char <= UPPER_Z) ||
    (char >= LOWER_A && char <= LOWER_Z)
  )
}

function skipDigits(input: InputStream, offset: number): number {
  while (isDigit(peek(input, offset))) offset++
  return offset
}

export const numberTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  let offset = 0
  if (peek(input, offset) === MINUS) offset++
  const first = peek(input, offset)
  if (!isDigit(first)) return
  offset++
  if (first !== ZERO) offset = skipDigits(input, offset)
  let float = false
  if (peek(input, offset) === DOT) {
    if (!isDigit(peek(input, offset + 1))) return
    offset = skipDigits(input, offset + 1)
    float = true
  }
  const exponent = peek(input, offset)
  if (exponent === LOWER_E || exponent === UPPER_E) {
    offset++
    const sign = peek(input, offset)
    if (sign === PLUS || sign === MINUS) offset++
    if (!isDigit(peek(input, offset))) return
    offset = skipDigits(input, offset)
    float = true
  }
  const next = peek(input, offset)
  if (isDigit(next) || next === DOT || isNameStart(next)) return
  input.acceptToken(float ? terms.FloatValue : terms.IntValue, offset)
})

const keywords = new Map<string, number>([
  ['query', terms.queryKeyword],
  ['mutation', terms.mutationKeyword],
  ['subscription', terms.subscriptionKeyword],
  ['fragment', terms.fragmentKeyword],
  ['on', terms.onKeyword],
  ['true', terms.trueKeyword],
  ['false', terms.falseKeyword],
  ['null', terms.nullKeyword],
  ['schema', terms.schemaKeyword],
  ['extend', terms.extendKeyword],
  ['scalar', terms.scalarKeyword],
  ['type', terms.typeKeyword],
  ['interface', terms.interfaceKeyword],
  ['implements', terms.implementsKeyword],
  ['union', terms.unionKeyword],
  ['enum', terms.enumKeyword],
  ['input', terms.inputKeyword],
  ['directive', terms.directiveKeyword],
  ['repeatable', terms.repeatableKeyword],
])

const directiveLocations = new Set([
  'QUERY',
  'MUTATION',
  'SUBSCRIPTION',
  'FIELD',
  'FRAGMENT_DEFINITION',
  'FRAGMENT_SPREAD',
  'INLINE_FRAGMENT',
  'VARIABLE_DEFINITION',
  'SCHEMA',
  'SCALAR',
  'OBJECT',
  'FIELD_DEFINITION',
  'ARGUMENT_DEFINITION',
  'INTERFACE',
  'UNION',
  'ENUM',
  'ENUM_VALUE',
  'INPUT_OBJECT',
  'INPUT_FIELD_DEFINITION',
])

const reservedEnumValues = new Set(['true', 'false', 'null'])

function isNameChar(char: number): boolean {
  return isNameStart(char) || isDigit(char)
}

export const nameTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (!isNameStart(input.next)) return
  let name = ''
  while (isNameChar(input.next)) {
    name += String.fromCharCode(input.next)
    input.advance()
  }
  if (directiveLocations.has(name) && stack.canShift(terms.locationName)) {
    input.acceptToken(terms.locationName)
    return
  }
  const term = keywords.get(name)
  if (term !== undefined && stack.canShift(term)) {
    input.acceptToken(term)
  } else if (name !== 'on' && stack.canShift(terms.fragmentName)) {
    input.acceptToken(terms.fragmentName)
  } else if (!reservedEnumValues.has(name) && stack.canShift(terms.enumValueName)) {
    input.acceptToken(terms.enumValueName)
  } else {
    input.acceptToken(terms.Name)
  }
})

export const bodyTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (input.next === LEFT_BRACE && stack.canShift(terms.bodyOpen)) {
    input.acceptToken(terms.bodyOpen, 1)
  }
})

const simpleEscapes = new Set([
  DOUBLE_QUOTE,
  BACKSLASH,
  SLASH,
  LOWER_B,
  LOWER_F,
  LOWER_N,
  LOWER_R,
  LOWER_T,
])

function hexValue(char: number): number {
  if (isDigit(char)) return char - ZERO
  if (char >= UPPER_A && char <= UPPER_F) return char - UPPER_A + 10
  if (char >= LOWER_A && char <= LOWER_F) return char - LOWER_A + 10
  return -1
}

function readFixedHex(input: InputStream, offset: number): number {
  let value = 0
  for (let i = 0; i < 4; i++) {
    const digit = hexValue(peek(input, offset + i))
    if (digit < 0) return -1
    value = value * 16 + digit
  }
  return value
}

function isLeadingSurrogate(value: number): boolean {
  return value >= 0xd800 && value <= 0xdbff
}

function isTrailingSurrogate(value: number): boolean {
  return value >= 0xdc00 && value <= 0xdfff
}

function isScalarValue(value: number): boolean {
  return (
    value >= 0 && value <= 0x10ffff && !isLeadingSurrogate(value) && !isTrailingSurrogate(value)
  )
}

function readUnicodeEscape(input: InputStream): number {
  if (peek(input, 2) === LEFT_BRACE) {
    let value = 0
    let offset = 3
    while (offset < 11) {
      const digit = hexValue(peek(input, offset))
      if (digit < 0) break
      value = value * 16 + digit
      offset++
    }
    if (offset === 3 || peek(input, offset) !== RIGHT_BRACE || !isScalarValue(value)) return 0
    return offset + 1
  }
  const value = readFixedHex(input, 2)
  if (value < 0) return 0
  if (isScalarValue(value)) return 6
  if (!isLeadingSurrogate(value)) return 0
  if (peek(input, 6) !== BACKSLASH || peek(input, 7) !== LOWER_U) return 0
  return isTrailingSurrogate(readFixedHex(input, 8)) ? 12 : 0
}

export const escapeTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== BACKSLASH) return
  const char = peek(input, 1)
  const length = char === LOWER_U ? readUnicodeEscape(input) : simpleEscapes.has(char) ? 2 : 0
  if (length > 0) input.acceptToken(terms.Escape, length)
})
