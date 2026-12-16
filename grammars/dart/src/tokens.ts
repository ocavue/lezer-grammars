import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  ASTERISK,
  BACKSLASH,
  CARRIAGE_RETURN,
  DOLLAR,
  DOUBLE_QUOTE,
  LEFT_BRACE,
  LEFT_PAREN,
  LESS_THAN,
  LOWER_A,
  LOWER_F,
  LOWER_U,
  LOWER_X,
  LOWER_Z,
  NEWLINE,
  NINE,
  RIGHT_BRACE,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  TAB,
  UNDERSCORE,
  UPPER_A,
  UPPER_F,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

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

function isWordChar(char: number): boolean {
  return isNameChar(char) || char === DOLLAR
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || char === NEWLINE || char === CARRIAGE_RETURN
}

function isHex(char: number): boolean {
  return (
    (char >= ZERO && char <= NINE) ||
    (char >= UPPER_A && char <= UPPER_F) ||
    (char >= LOWER_A && char <= LOWER_F)
  )
}

interface StringKind {
  content: number
  end: number
  quote: number
  triple: boolean
}

const kinds: StringKind[] = [
  { content: terms.sqContent, end: terms.sqEnd, quote: SINGLE_QUOTE, triple: false },
  { content: terms.dqContent, end: terms.dqEnd, quote: DOUBLE_QUOTE, triple: false },
  { content: terms.tsqContent, end: terms.tsqEnd, quote: SINGLE_QUOTE, triple: true },
  { content: terms.tdqContent, end: terms.tdqEnd, quote: DOUBLE_QUOTE, triple: true },
]

function escapeLength(input: InputStream): number {
  const next = peek(input, 1)
  if (next === -1) return 1
  if (next === LOWER_X) {
    let length = 2
    while (length < 4 && isHex(peek(input, length))) length++
    return length
  }
  if (next === LOWER_U) {
    if (peek(input, 2) === LEFT_BRACE) {
      let length = 3
      while (isHex(peek(input, length))) length++
      return peek(input, length) === RIGHT_BRACE ? length + 1 : length
    }
    let length = 2
    while (length < 6 && isHex(peek(input, length))) length++
    return length
  }
  return 2
}

function isEnd(input: InputStream, kind: StringKind, offset: number): boolean {
  if (peek(input, offset) !== kind.quote) return false
  if (!kind.triple) return true
  return peek(input, offset + 1) === kind.quote && peek(input, offset + 2) === kind.quote
}

export const stringTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.interpolationIdentifier)) {
      if (!isNameStart(input.next)) return
      let length = 1
      while (isNameChar(peek(input, length))) length++
      input.acceptToken(terms.interpolationIdentifier, length)
      return
    }
    if (input.next === RIGHT_BRACE && stack.canShift(terms.interpolationEnd)) {
      input.acceptToken(terms.interpolationEnd, 1)
      return
    }
    const kind = kinds.find((candidate) => stack.canShift(candidate.end))
    if (!kind) return
    const next = input.next
    if (next === -1) return
    if (next === BACKSLASH) {
      input.acceptToken(terms.Escape, escapeLength(input))
      return
    }
    if (next === DOLLAR) {
      const after = peek(input, 1)
      if (after === LEFT_BRACE) {
        input.acceptToken(terms.interpolationStart, 2)
        return
      }
      if (isNameStart(after)) {
        input.acceptToken(terms.interpolationDollar, 1)
        return
      }
    }
    if (isEnd(input, kind, 0)) {
      input.acceptToken(kind.end, kind.triple ? 3 : 1)
      return
    }
    if (next === NEWLINE && !kind.triple) {
      input.acceptToken(kind.end, 0)
      return
    }
    let length = 0
    while (true) {
      const char = peek(input, length)
      if (char === -1 || char === BACKSLASH || isEnd(input, kind, length)) break
      if (char === DOLLAR && length > 0) break
      if (char === NEWLINE) {
        if (kind.triple) length++
        break
      }
      length++
    }
    if (length > 0) input.acceptToken(kind.content, length)
  },
  { contextual: true },
)

export const commentTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== SLASH) return
  const second = peek(input, 1)
  if (second === SLASH) {
    const doc = peek(input, 2) === SLASH && peek(input, 3) !== SLASH
    let length = 2
    while (peek(input, length) !== NEWLINE && peek(input, length) !== -1) length++
    input.acceptToken(doc ? terms.DocComment : terms.LineComment, length)
    return
  }
  if (second !== ASTERISK) return
  const doc = peek(input, 2) === ASTERISK && peek(input, 3) !== SLASH
  let depth = 1
  let length = 2
  while (depth > 0) {
    const char = peek(input, length)
    if (char === -1) break
    if (char === SLASH && peek(input, length + 1) === ASTERISK) {
      depth++
      length += 2
    } else if (char === ASTERISK && peek(input, length + 1) === SLASH) {
      depth--
      length += 2
    } else {
      length++
    }
  }
  input.acceptToken(doc ? terms.DocComment : terms.BlockComment, length)
})

export const braceTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== LEFT_BRACE) return
    if (stack.canShift(terms.switchBlockStart)) input.acceptToken(terms.switchBlockStart, 1)
    else if (stack.canShift(terms.blockStart)) input.acceptToken(terms.blockStart, 1)
  },
  { contextual: true },
)

const contextualKeywords = new Map<string, number>([
  ['abstract', terms.abstractKeyword],
  ['base', terms.baseKeyword],
  ['covariant', terms.covariantKeyword],
  ['export', terms.exportKeyword],
  ['extension', terms.extensionKeyword],
  ['external', terms.externalKeyword],
  ['factory', terms.factoryKeyword],
  ['get', terms.getKeyword],
  ['import', terms.importKeyword],
  ['interface', terms.interfaceKeyword],
  ['late', terms.lateKeyword],
  ['library', terms.libraryKeyword],
  ['mixin', terms.mixinKeyword],
  ['part', terms.partKeyword],
  ['sealed', terms.sealedKeyword],
  ['set', terms.setKeyword],
  ['static', terms.staticKeyword],
  ['typedef', terms.typedefKeyword],
])

const parenKeywords = new Set(['factory', 'static', 'external', 'late', 'covariant'])

export const contextualKeywordTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!isNameStart(input.next)) return
    let word = ''
    let length = 0
    while (isWordChar(peek(input, length)) && length < 10) {
      word += String.fromCharCode(peek(input, length))
      length++
    }
    const term = contextualKeywords.get(word)
    if (term === undefined || isWordChar(peek(input, length)) || !stack.canShift(term)) return
    while (isSpace(peek(input, length))) length++
    const next = peek(input, length)
    if (
      isWordChar(next) ||
      next === SINGLE_QUOTE ||
      next === DOUBLE_QUOTE ||
      (next === LEFT_PAREN && parenKeywords.has(word)) ||
      (word === 'extension' && next === LESS_THAN)
    ) {
      input.acceptToken(term, word.length)
    }
  },
  { contextual: true },
)
