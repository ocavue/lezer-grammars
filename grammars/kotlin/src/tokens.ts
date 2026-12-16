import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  ASTERISK,
  AT,
  BACKSLASH,
  BANG,
  BRACKET_OPEN,
  BACKTICK,
  BOM,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  DASH,
  DIGIT_0,
  DIGIT_9,
  DOLLAR,
  DOT,
  EQUALS,
  FORM_FEED,
  GREATER_THAN,
  LESS_THAN,
  LOWER_A,
  LOWER_U,
  LOWER_Z,
  NEWLINE,
  NON_ASCII,
  PAREN_CLOSE,
  PAREN_OPEN,
  PIPE,
  QUESTION,
  QUOTE,
  SEMICOLON,
  SLASH,
  SPACE,
  TAB,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isIdentifierStart(c: number): boolean {
  return (
    (c >= LOWER_A && c <= LOWER_Z) ||
    (c >= UPPER_A && c <= UPPER_Z) ||
    c === UNDERSCORE ||
    (c >= NON_ASCII && c !== BOM)
  )
}

function isIdentifierChar(c: number): boolean {
  return isIdentifierStart(c) || (c >= DIGIT_0 && c <= DIGIT_9)
}

function isLineBreak(c: number): boolean {
  return c === NEWLINE || c === CARRIAGE_RETURN
}

function isSpace(c: number): boolean {
  return c === SPACE || c === TAB || c === FORM_FEED || c === BOM
}

function readWord(input: InputStream, offset: number): string {
  let word = ''
  for (let c = peek(input, offset); isIdentifierChar(c); c = peek(input, offset)) {
    word += String.fromCodePoint(c)
    offset += c > 0xffff ? 2 : 1
  }
  return word
}

function skipSpaces(input: InputStream, offset: number): number {
  while (isSpace(peek(input, offset))) offset++
  return offset
}

function skipBlockComment(input: InputStream, offset: number): number {
  let depth = 0
  while (true) {
    const c = peek(input, offset)
    if (c < 0) return offset
    if (c === SLASH && peek(input, offset + 1) === ASTERISK) {
      depth++
      offset += 2
    } else if (c === ASTERISK && peek(input, offset + 1) === SLASH) {
      depth--
      offset += 2
      if (depth === 0) return offset
    } else {
      offset++
    }
  }
}

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (peek(input, 0) !== SLASH || peek(input, 1) !== ASTERISK) return
  input.acceptToken(terms.BlockComment, skipBlockComment(input, 0))
})

function skipTrivia(input: InputStream, offset: number): number {
  while (true) {
    const c = peek(input, offset)
    if (isSpace(c) || isLineBreak(c)) {
      offset++
    } else if (c === SLASH && peek(input, offset + 1) === SLASH) {
      while (peek(input, offset) >= 0 && !isLineBreak(peek(input, offset))) offset++
    } else if (c === SLASH && peek(input, offset + 1) === ASTERISK) {
      offset = skipBlockComment(input, offset)
    } else {
      return offset
    }
  }
}

const declarationModifiers = new Set([
  'public',
  'private',
  'protected',
  'internal',
  'open',
  'final',
  'abstract',
  'sealed',
  'data',
  'enum',
  'annotation',
  'inner',
  'value',
  'inline',
  'override',
  'lateinit',
  'const',
  'suspend',
  'tailrec',
  'operator',
  'infix',
  'external',
  'expect',
  'actual',
  'companion',
])

function skipInlineComments(input: InputStream, offset: number): number {
  while (true) {
    offset = skipSpaces(input, offset)
    if (peek(input, offset) !== SLASH || peek(input, offset + 1) !== ASTERISK) return offset
    offset = skipBlockComment(input, offset)
  }
}

function lineStart(input: InputStream, offset: number): number {
  let start = offset
  while (peek(input, start - 1) >= 0 && !isLineBreak(peek(input, start - 1))) start--
  return skipSpaces(input, start)
}

function indentation(input: InputStream, offset: number): number {
  let start = offset
  while (peek(input, start - 1) >= 0 && !isLineBreak(peek(input, start - 1))) start--
  let end = start
  while (isSpace(peek(input, end))) end++
  return end - start
}

function skipAnnotation(input: InputStream, offset: number): number {
  offset++
  while (true) {
    const word = readWord(input, offset)
    if (!word) return -1
    offset += word.length
    if (peek(input, offset) !== DOT && peek(input, offset) !== COLON) break
    offset++
  }
  if (peek(input, offset) !== PAREN_OPEN) return offset
  let depth = 0
  while (true) {
    const c = peek(input, offset)
    if (c < 0) return -1
    offset++
    if (c === PAREN_OPEN) depth++
    else if (c === PAREN_CLOSE && --depth === 0) return offset
  }
}

function startsConstructor(input: InputStream, offset: number): boolean {
  while (true) {
    if (peek(input, offset) === AT) {
      offset = skipAnnotation(input, offset)
      if (offset < 0) return false
      offset = skipTrivia(input, offset)
      continue
    }
    const word = readWord(input, offset)
    if (word === 'constructor')
      return peek(input, skipSpaces(input, offset + word.length)) === PAREN_OPEN
    if (!declarationModifiers.has(word)) return false
    offset = skipTrivia(input, offset + word.length)
  }
}

const accessorModifiers = new Set([
  'private',
  'protected',
  'internal',
  'public',
  'override',
  'open',
  'final',
  'abstract',
  'inline',
  'external',
])

function isAccessor(input: InputStream, offset: number): boolean {
  while (true) {
    if (peek(input, offset) === AT) {
      offset = skipAnnotation(input, offset)
      if (offset < 0) return false
      offset = skipTrivia(input, offset)
      continue
    }
    const word = readWord(input, offset)
    offset = skipSpaces(input, offset + word.length)
    if (accessorModifiers.has(word)) continue
    if (word !== 'get' && word !== 'set') return false
    const c = peek(input, offset)
    return (
      c < 0 ||
      c === PAREN_OPEN ||
      c === EQUALS ||
      c === SEMICOLON ||
      c === BRACE_CLOSE ||
      isLineBreak(c) ||
      (c === SLASH && peek(input, offset + 1) === SLASH)
    )
  }
}

function followsProperty(input: InputStream, offset: number): boolean {
  const start = lineStart(input, -1)
  if (indentation(input, offset) > indentation(input, -1)) return true
  return peek(input, start) === BRACE_CLOSE || isAccessor(input, start)
}

const continuationWords = new Map([
  ['as', 0],
  ['by', 0],
  ['where', 0],
  ['else', -1],
  ['catch', PAREN_OPEN],
  ['finally', BRACE_OPEN],
])

function continuesLine(input: InputStream, offset: number): boolean {
  const c = peek(input, offset)
  const next = peek(input, offset + 1)
  switch (c) {
    case DOT:
    case BRACE_OPEN:
    case BRACE_CLOSE:
    case PAREN_CLOSE:
    case BRACKET_CLOSE:
    case COMMA:
      return true
    case QUESTION:
      return next === DOT || next === COLON
    case AMPERSAND:
      return next === AMPERSAND
    case PIPE:
      return next === PIPE
    case COLON:
      return next !== COLON
    case EQUALS:
      return next !== EQUALS
    case DASH:
      return next === GREATER_THAN
  }
  const word = readWord(input, offset)
  const follower = continuationWords.get(word)
  if (follower === undefined) return false
  const after = skipSpaces(input, offset + word.length)
  const ch = peek(input, after)
  const following = peek(input, after + 1)
  if (
    ch === DOT ||
    ch === PAREN_OPEN ||
    ch === EQUALS ||
    ch === BRACKET_OPEN ||
    (ch === QUESTION && following === DOT) ||
    (ch === BANG && following === BANG)
  ) {
    return follower > 0 && ch === follower
  }
  if (follower < 0) return ch !== DASH || following !== GREATER_THAN
  return follower === 0 || ch === follower
}

export const newlines: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = peek(input, 0)
    if (!isLineBreak(c)) return
    const length = c === CARRIAGE_RETURN && peek(input, 1) === NEWLINE ? 2 : 1
    const offset = skipTrivia(input, 0)
    if (peek(input, offset) < 0) return
    if (
      stack.canShift(terms.accessorSep) &&
      followsProperty(input, offset) &&
      isAccessor(input, offset)
    ) {
      input.acceptToken(terms.accessorSep, length)
      return
    }
    const deeper = indentation(input, offset) > indentation(input, -1)
    if (
      !stack.canShift(terms.semi) ||
      continuesLine(input, offset) ||
      (deeper && startsConstructor(input, offset))
    ) {
      return
    }
    input.acceptToken(terms.semi, length)
  },
  { contextual: true },
)

function templateLength(input: InputStream): number {
  if (peek(input, 0) !== DOLLAR) return 0
  const c = peek(input, 1)
  if (c === BRACE_OPEN) return 2
  if (isIdentifierStart(c) || c === BACKTICK) return 1
  return 0
}

function readEscape(input: InputStream): void {
  input.advance()
  const c = peek(input, 0)
  if (c < 0 || isLineBreak(c)) return
  input.advance()
  if (c !== LOWER_U) return
  for (let i = 0; i < 4 && /[0-9a-f]/i.test(String.fromCharCode(peek(input, 0))); i++) {
    input.advance()
  }
}

function quoteRun(input: InputStream): number {
  let count = 0
  while (peek(input, count) === QUOTE) count++
  return count
}

function stringToken(input: InputStream): void {
  const c = peek(input, 0)
  if (c === QUOTE) {
    input.acceptToken(terms.stringEnd, 1)
    return
  }
  if (c === BACKSLASH) {
    readEscape(input)
    input.acceptToken(terms.Escape)
    return
  }
  const template = templateLength(input)
  if (template === 2) {
    input.acceptToken(terms.interpolationStart, 2)
    return
  }
  if (template === 1) {
    input.acceptToken(terms.templateDollar, 1)
    return
  }
  let length = 0
  while (true) {
    const next = peek(input, 0)
    if (next < 0 || next === QUOTE || next === BACKSLASH || isLineBreak(next)) break
    if (length > 0 && templateLength(input) > 0) break
    input.advance()
    length++
  }
  if (length > 0) input.acceptToken(terms.stringContent)
}

function rawStringToken(input: InputStream): void {
  const run = quoteRun(input)
  if (run === 3) {
    input.acceptToken(terms.rawStringEnd, 3)
    return
  }
  if (run > 3) {
    input.acceptToken(terms.rawStringContent, run - 3)
    return
  }
  const template = templateLength(input)
  if (template === 2) {
    input.acceptToken(terms.interpolationStart, 2)
    return
  }
  if (template === 1) {
    input.acceptToken(terms.templateDollar, 1)
    return
  }
  let length = 0
  while (true) {
    const next = peek(input, 0)
    if (next < 0) break
    if (next === QUOTE && quoteRun(input) >= 3) break
    if (length > 0 && templateLength(input) > 0) break
    input.advance()
    length++
    if (next === NEWLINE) break
  }
  if (length > 0) input.acceptToken(terms.rawStringContent)
}

export const stringTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.stringEnd)) stringToken(input)
    else if (stack.canShift(terms.rawStringEnd)) rawStringToken(input)
  },
  { contextual: true },
)

const declarationWords = new Set([
  'class',
  'interface',
  'fun',
  'val',
  'var',
  'object',
  'constructor',
  'typealias',
  'get',
  'set',
  'init',
])

const parameterModifiers = new Set(['vararg', 'noinline', 'crossinline', 'reified', 'out', 'in'])

const labelKeywords = new Set(['this', 'super', 'return', 'break', 'continue'])

function isModifier(input: InputStream, stack: Stack, word: string): boolean {
  const offset = skipInlineComments(input, word.length)
  const c = peek(input, offset)
  if (declarationModifiers.has(word)) {
    if (c === AT) return true
    if (word === 'suspend' && c === PAREN_OPEN) return true
    const next = readWord(input, offset)
    if (
      declarationModifiers.has(next) ||
      declarationWords.has(next) ||
      parameterModifiers.has(next)
    ) {
      return true
    }
    if (word !== 'suspend') return false
  } else if (!parameterModifiers.has(word)) {
    return false
  }
  if (stack.canShift(terms.semi)) return false
  return isIdentifierStart(c) || c === AT || c === BACKTICK
}

export const words: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!isIdentifierStart(peek(input, 0))) return
    const word = readWord(input, 0)
    if (
      peek(input, word.length) === AT &&
      !labelKeywords.has(word) &&
      (stack.canShift(terms.labelDef) || stack.canShift(terms.lambdaLabelDef))
    ) {
      const brace = peek(input, skipSpaces(input, word.length + 1)) === BRACE_OPEN
      if (brace && stack.canShift(terms.lambdaLabelDef)) {
        input.acceptToken(terms.lambdaLabelDef, word.length + 1)
      } else {
        input.acceptToken(terms.labelDef, word.length + 1)
      }
      return
    }
    if (stack.canShift(terms.Modifier) && isModifier(input, stack, word)) {
      input.acceptToken(terms.Modifier, word.length)
    }
  },
  { contextual: true },
)

const typeArgumentChars = new Set([
  SPACE,
  TAB,
  NEWLINE,
  CARRIAGE_RETURN,
  COMMA,
  DOT,
  QUESTION,
  ASTERISK,
  PAREN_OPEN,
  PAREN_CLOSE,
  AT,
  COLON,
  BACKTICK,
])

function followsSuper(input: InputStream): boolean {
  let offset = -1
  while (isSpace(peek(input, offset))) offset--
  let word = ''
  for (let c = peek(input, offset); isIdentifierChar(c); c = peek(input, --offset)) {
    word = String.fromCharCode(c) + word
  }
  return word === 'super'
}

function typeArgumentsEnd(input: InputStream): number {
  let depth = 1
  let offset = 1
  while (true) {
    const c = peek(input, offset)
    if (c === LESS_THAN) depth++
    else if (c === GREATER_THAN) {
      depth--
      if (depth === 0) return offset + 1
    } else if (c === DASH && peek(input, offset + 1) === GREATER_THAN) offset++
    else if (c === AMPERSAND && peek(input, offset + 1) === AMPERSAND) return -1
    else if (c !== AMPERSAND && !isIdentifierChar(c) && !typeArgumentChars.has(c)) return -1
    offset++
  }
}

export const typeArgs: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (peek(input, 0) !== LESS_THAN || !stack.canShift(terms.typeArgsStart)) return
    if (followsSuper(input)) return
    const end = typeArgumentsEnd(input)
    if (end < 0) return
    const offset = skipSpaces(input, end)
    const c = peek(input, offset)
    const next = peek(input, offset + 1)
    if (
      c === PAREN_OPEN ||
      c === BRACE_OPEN ||
      (c === DOT && next !== DOT) ||
      (c === COLON && next === COLON) ||
      (c === QUESTION && next === DOT)
    ) {
      input.acceptToken(terms.typeArgsStart, 1)
    }
  },
  { contextual: true },
)
