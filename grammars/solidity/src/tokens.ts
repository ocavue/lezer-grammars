import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  CARRIAGE_RETURN,
  COLON,
  DIGIT_0,
  DIGIT_9,
  DOLLAR,
  LEFT_BRACE,
  LOWER_A,
  LOWER_Z,
  NEWLINE,
  SEMICOLON,
  SLASH,
  SPACE,
  STAR,
  TAB,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || char === NEWLINE || char === CARRIAGE_RETURN
}

function isIdentifierChar(char: number): boolean {
  return (
    (char >= LOWER_A && char <= LOWER_Z) ||
    (char >= UPPER_A && char <= UPPER_Z) ||
    (char >= DIGIT_0 && char <= DIGIT_9) ||
    char === UNDERSCORE ||
    char === DOLLAR
  )
}

function skipSpace(input: InputStream, offset: number): number {
  while (true) {
    const char = peek(input, offset)
    if (isSpace(char)) {
      offset++
    } else if (char === SLASH && peek(input, offset + 1) === SLASH) {
      offset += 2
      while (peek(input, offset) !== NEWLINE && peek(input, offset) !== -1) offset++
    } else if (char === SLASH && peek(input, offset + 1) === STAR) {
      offset += 2
      while (
        peek(input, offset) !== -1 &&
        !(peek(input, offset) === STAR && peek(input, offset + 1) === SLASH)
      )
        offset++
      if (peek(input, offset) === -1) return offset
      offset += 2
    } else {
      return offset
    }
  }
}

export const callOptionsTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== LEFT_BRACE || !stack.canShift(terms.callOptionsOpen)) return
    let offset = skipSpace(input, 1)
    const start = offset
    while (isIdentifierChar(peek(input, offset))) offset++
    if (offset === start) return
    if (peek(input, skipSpace(input, offset)) === COLON) input.acceptToken(terms.callOptionsOpen, 1)
  },
  { contextual: true },
)

export const commentTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== SLASH) return
  const second = peek(input, 1)
  if (second === SLASH) {
    const doc = peek(input, 2) === SLASH && peek(input, 3) !== SLASH
    let end = 2
    while (peek(input, end) !== NEWLINE && peek(input, end) !== -1) end++
    input.acceptToken(doc ? terms.DocComment : terms.LineComment, end)
  } else if (second === STAR) {
    const doc = peek(input, 2) === STAR && peek(input, 3) !== STAR && peek(input, 3) !== SLASH
    let end = 2
    while (true) {
      const char = peek(input, end)
      if (char === -1) break
      end++
      if (char === STAR && peek(input, end) === SLASH) {
        end++
        break
      }
    }
    input.acceptToken(doc ? terms.DocComment : terms.BlockComment, end)
  }
})

export const pragmaTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  const first = input.next
  if (first === -1 || first === SEMICOLON || isSpace(first)) return
  if (first === SLASH && (peek(input, 1) === SLASH || peek(input, 1) === STAR)) return
  let end = 0
  let last = 0
  while (true) {
    const char = peek(input, end)
    if (char === -1 || char === SEMICOLON || char === NEWLINE) break
    end++
    if (!isSpace(char)) last = end
  }
  input.acceptToken(terms.PragmaValue, last)
})

const elementaryTypes: ReadonlySet<string> = (() => {
  const names = ['address', 'bool', 'string', 'bytes', 'int', 'uint', 'fixed', 'ufixed', 'byte']
  for (let bits = 8; bits <= 256; bits += 8) names.push(`int${bits}`, `uint${bits}`)
  for (let size = 1; size <= 32; size++) names.push(`bytes${size}`)
  return new Set(names)
})()

const fixedType = /^u?fixed\d+x\d+$/

const numberUnits: ReadonlySet<string> = new Set([
  'wei',
  'gwei',
  'ether',
  'seconds',
  'minutes',
  'hours',
  'days',
  'weeks',
  'years',
])

export function specializeIdentifier(value: unknown, _stack: unknown): number {
  if (typeof value !== 'string') return -1
  if (elementaryTypes.has(value) || fixedType.test(value)) return terms.ElementaryTypeName
  if (numberUnits.has(value)) return terms.NumberUnit
  return -1
}
