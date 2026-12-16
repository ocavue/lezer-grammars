import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  APOSTROPHE,
  ASTERISK,
  BACKSLASH,
  BANG,
  BOM,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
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
  PLUS,
  QUESTION,
  QUOTE,
  SEMICOLON,
  SLASH,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isLetter(c: number): boolean {
  return (
    (c >= LOWER_A && c <= LOWER_Z) ||
    (c >= UPPER_A && c <= UPPER_Z) ||
    c === UNDERSCORE ||
    (c >= NON_ASCII && c !== BOM)
  )
}

function isIdentifierStart(c: number): boolean {
  return isLetter(c) || c === DOLLAR
}

function isDigit(c: number): boolean {
  return c >= DIGIT_0 && c <= DIGIT_9
}

function isIdentifierChar(c: number): boolean {
  return isIdentifierStart(c) || isDigit(c)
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
  offset += 2
  while (true) {
    const c = peek(input, offset)
    if (c < 0) return offset
    if (c === ASTERISK && peek(input, offset + 1) === SLASH) return offset + 2
    offset++
  }
}

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (peek(input, 0) !== SLASH || peek(input, 1) !== ASTERISK) return
  const doc = peek(input, 2) === ASTERISK && peek(input, 3) !== SLASH
  input.acceptToken(doc ? terms.DocComment : terms.BlockComment, skipBlockComment(input, 0))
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

const continuationWords = new Set(['else', 'catch', 'finally', 'throws'])

function continuesLine(input: InputStream, stack: Stack, offset: number): boolean {
  const c = peek(input, offset)
  const next = peek(input, offset + 1)
  switch (c) {
    case DOT:
      return next !== DOT
    case BRACE_OPEN:
      return stack.canShift(terms.blockBrace)
    case BRACE_CLOSE:
    case PAREN_CLOSE:
    case BRACKET_CLOSE:
    case COMMA:
    case COLON:
    case QUESTION:
      return true
    case ASTERISK:
      return next === DOT
    case AMPERSAND:
      return next === AMPERSAND
    case PIPE:
      return next === PIPE
  }
  const word = readWord(input, offset)
  return continuationWords.has(word)
}

export const newlines: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = peek(input, 0)
    if (!isLineBreak(c) || !stack.canShift(terms.semi) || previousCodeChar(input) === COMMA) return
    const length = c === CARRIAGE_RETURN && peek(input, 1) === NEWLINE ? 2 : 1
    const offset = skipTrivia(input, 0)
    if (peek(input, offset) < 0 || continuesLine(input, stack, offset)) return
    if (stack.canShift(terms.paramsMark) && closureHasParameters(input, offset)) return
    input.acceptToken(terms.semi, length)
  },
  { contextual: true },
)

function interpolationLength(input: InputStream, offset: number): number {
  if (peek(input, offset) !== DOLLAR) return 0
  const c = peek(input, offset + 1)
  if (c === BRACE_OPEN) return 2
  if (isLetter(c)) return 1
  return 0
}

function readEscape(input: InputStream): void {
  input.advance()
  const c = peek(input, 0)
  if (c < 0) return
  if (c === CARRIAGE_RETURN && peek(input, 1) === NEWLINE) input.advance()
  input.advance()
  if (c !== LOWER_U) return
  for (let i = 0; i < 4 && /[0-9a-f]/i.test(String.fromCharCode(peek(input, 0))); i++) {
    input.advance()
  }
}

const SINGLE = 0
const TRIPLE_SINGLE = 1
const DOUBLE = 2
const TRIPLE_DOUBLE = 3
const SLASHY = 4
const DOLLAR_SLASHY = 5

const endTerms = [
  terms.singleEnd,
  terms.tripleSingleEnd,
  terms.doubleEnd,
  terms.tripleDoubleEnd,
  terms.slashyEnd,
  terms.dollarSlashyEnd,
]

function stringMode(stack: Stack): number {
  return endTerms.findIndex((term) => stack.canShift(term))
}

function tripleLength(input: InputStream, quote: number, offset: number): number {
  return peek(input, offset) === quote &&
    peek(input, offset + 1) === quote &&
    peek(input, offset + 2) === quote
    ? 3
    : 0
}

function endLength(input: InputStream, mode: number, offset: number): number {
  const c = peek(input, offset)
  switch (mode) {
    case SINGLE:
      return c === APOSTROPHE ? 1 : 0
    case DOUBLE:
      return c === QUOTE ? 1 : 0
    case TRIPLE_SINGLE:
      return tripleLength(input, APOSTROPHE, offset)
    case TRIPLE_DOUBLE:
      return tripleLength(input, QUOTE, offset)
    case SLASHY:
      return c === SLASH ? 1 : 0
    default:
      return c === SLASH && peek(input, offset + 1) === DOLLAR ? 2 : 0
  }
}

function escapeLength(input: InputStream, mode: number, offset: number): number {
  const c = peek(input, offset)
  const next = peek(input, offset + 1)
  if (mode === DOLLAR_SLASHY) {
    if (c !== DOLLAR) return 0
    return next === DOLLAR || next === SLASH ? 2 : 0
  }
  if (c !== BACKSLASH) return 0
  if (mode === SLASHY) return next === SLASH || isLineBreak(next) ? -1 : 0
  return -1
}

function stringToken(input: InputStream, stack: Stack, mode: number): void {
  if (peek(input, 0) === DOT && stack.canShift(terms.interpolationDot)) {
    if (isLetter(peek(input, 1))) {
      input.acceptToken(terms.interpolationDot, 1)
      return
    }
  }
  const end = endLength(input, mode, 0)
  if (end > 0) {
    const triple = mode === TRIPLE_SINGLE || mode === TRIPLE_DOUBLE
    if (triple && endLength(input, mode, 1) > 0) input.acceptToken(terms.stringContent, 1)
    else input.acceptToken(endTerms[mode], end)
    return
  }
  const escape = escapeLength(input, mode, 0)
  if (escape < 0) {
    readEscape(input)
    input.acceptToken(terms.Escape)
    return
  }
  if (escape > 0) {
    input.acceptToken(terms.Escape, escape)
    return
  }
  const interpolating = mode >= DOUBLE
  if (interpolating) {
    const template = interpolationLength(input, 0)
    if (template === 2) {
      input.acceptToken(terms.interpolationStart, 2)
      return
    }
    if (template === 1) {
      input.acceptToken(terms.templateDollar, 1)
      return
    }
  }
  const multiline = mode !== SINGLE && mode !== DOUBLE
  let length = 0
  while (true) {
    const next = peek(input, length)
    if (next < 0) break
    if (length > 0) {
      if (endLength(input, mode, length) > 0 || escapeLength(input, mode, length) !== 0) break
      if (interpolating && interpolationLength(input, length) > 0) break
    }
    if (isLineBreak(next)) {
      if (!multiline) break
      length += next === CARRIAGE_RETURN && peek(input, length + 1) === NEWLINE ? 2 : 1
      break
    }
    length++
  }
  if (length > 0) input.acceptToken(terms.stringContent, length)
}

export const stringTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const mode = stringMode(stack)
    if (mode >= 0) stringToken(input, stack, mode)
  },
  { contextual: true },
)

const primitiveTypes = new Set([
  'boolean',
  'byte',
  'char',
  'short',
  'int',
  'long',
  'float',
  'double',
  'void',
])

const reservedWords = new Set([
  'abstract',
  'as',
  'assert',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'def',
  'default',
  'do',
  'else',
  'enum',
  'extends',
  'false',
  'final',
  'finally',
  'for',
  'goto',
  'if',
  'implements',
  'import',
  'in',
  'instanceof',
  'interface',
  'native',
  'new',
  'null',
  'package',
  'private',
  'protected',
  'public',
  'return',
  'static',
  'strictfp',
  'super',
  'switch',
  'synchronized',
  'this',
  'throw',
  'throws',
  'transient',
  'true',
  'try',
  'volatile',
  'while',
])

const contextualWords = new Set(['trait', 'record'])

interface TypeScan {
  end: number
  strong: boolean
}

function scanGenerics(input: InputStream, offset: number): number {
  let depth = 0
  while (true) {
    const c = peek(input, offset)
    if (c === LESS_THAN) {
      depth++
    } else if (c === GREATER_THAN) {
      depth--
      if (depth === 0) return offset + 1
    } else if (
      !isIdentifierChar(c) &&
      !isSpace(c) &&
      c !== COMMA &&
      c !== DOT &&
      c !== QUESTION &&
      c !== AMPERSAND &&
      c !== BRACKET_OPEN &&
      c !== BRACKET_CLOSE
    ) {
      return -1
    }
    offset++
  }
}

function isWordStart(word: string): boolean {
  return word !== '' && !isDigit(word.codePointAt(0) ?? 0) && !reservedWords.has(word)
}

function scanType(input: InputStream, offset: number): TypeScan | null {
  let word = readWord(input, offset)
  if (!isWordStart(word) || contextualWords.has(word)) return null
  offset += word.length
  let strong = false
  while (true) {
    const c = peek(input, offset)
    if (c === DOT && isIdentifierStart(peek(input, offset + 1))) {
      word = readWord(input, offset + 1)
      offset += word.length + 1
    } else if (c === LESS_THAN) {
      const end = scanGenerics(input, offset)
      if (end < 0) return null
      offset = end
      strong = true
    } else {
      break
    }
  }
  while (peek(input, offset) === BRACKET_OPEN && peek(input, offset + 1) === BRACKET_CLOSE) {
    offset += 2
    strong = true
  }
  const first = word.codePointAt(0) ?? 0
  if (primitiveTypes.has(word) || (first >= UPPER_A && first <= UPPER_Z)) strong = true
  return { end: offset, strong }
}

function readName(input: InputStream, offset: number): number {
  const name = readWord(input, offset)
  return isWordStart(name) ? offset + name.length : -1
}

function readStringName(input: InputStream, offset: number): number {
  const quote = peek(input, offset)
  if (quote !== QUOTE && quote !== APOSTROPHE) return -1
  for (let end = offset + 1; ; end++) {
    const c = peek(input, end)
    if (c < 0 || isLineBreak(c)) return -1
    if (c === BACKSLASH) end++
    else if (c === quote)
      return peek(input, skipSpaces(input, end + 1)) === PAREN_OPEN ? end + 1 : -1
  }
}

function endsDeclarator(input: InputStream, offset: number): boolean {
  const c = peek(input, offset)
  const next = peek(input, offset + 1)
  return (
    c < 0 ||
    isLineBreak(c) ||
    c === COMMA ||
    c === SEMICOLON ||
    c === PAREN_OPEN ||
    c === BRACE_CLOSE ||
    (c === EQUALS && next !== EQUALS && next !== TILDE) ||
    (c === SLASH && (next === SLASH || next === ASTERISK))
  )
}

function typedName(input: InputStream, lenient: boolean): boolean {
  const type = scanType(input, 0)
  if (!type || (!lenient && !type.strong)) return false
  let end = type.end
  if (lenient) {
    while (peek(input, skipTrivia(input, end)) === PIPE) {
      const next = scanType(input, skipTrivia(input, skipTrivia(input, end) + 1))
      if (!next) return false
      end = next.end
    }
    const dots = skipSpaces(input, end)
    if (
      peek(input, dots) === DOT &&
      peek(input, dots + 1) === DOT &&
      peek(input, dots + 2) === DOT
    ) {
      return true
    }
  }
  const nameStart = skipSpaces(input, end)
  if (nameStart === end) return false
  if (readStringName(input, nameStart) > 0) return true
  const nameEnd = readName(input, nameStart)
  if (nameEnd < 0) return false
  return lenient || endsDeclarator(input, skipSpaces(input, nameEnd))
}

function closureHasParameters(input: InputStream, offset: number): boolean {
  let last = 0
  while (true) {
    const c = peek(input, offset)
    if (c === DASH && peek(input, offset + 1) === GREATER_THAN) return true
    if (isLineBreak(c) && last !== COMMA && last !== 0) return false
    if (!isSpace(c) && !isLineBreak(c)) last = c
    if (
      !isIdentifierChar(c) &&
      !isSpace(c) &&
      !isLineBreak(c) &&
      c !== COMMA &&
      c !== DOT &&
      c !== QUESTION &&
      c !== AMPERSAND &&
      c !== EQUALS &&
      c !== LESS_THAN &&
      c !== GREATER_THAN &&
      c !== BRACKET_OPEN &&
      c !== BRACKET_CLOSE
    ) {
      return false
    }
    offset++
  }
}

const commandStoppers = new Set([
  'as',
  'in',
  'instanceof',
  'else',
  'catch',
  'finally',
  'case',
  'default',
  'extends',
  'implements',
  'throws',
  'while',
])

function startsCommandArgument(input: InputStream): boolean {
  const c = peek(input, 0)
  if (c === QUOTE || c === APOSTROPHE || isDigit(c)) return true
  if (c === DOLLAR && peek(input, 1) === SLASH) return true
  if (!isIdentifierStart(c)) return false
  return !commandStoppers.has(readWord(input, 0))
}

function startsCast(input: InputStream): boolean {
  const start = skipSpaces(input, 1)
  const type = scanType(input, start)
  if (!type?.strong) return false
  const close = skipSpaces(input, type.end)
  if (peek(input, close) !== PAREN_CLOSE) return false
  const offset = skipSpaces(input, close + 1)
  const c = peek(input, offset)
  if (isIdentifierStart(c)) {
    const word = readWord(input, offset)
    return word !== 'instanceof' && word !== 'in' && word !== 'as'
  }
  if (c === DASH || c === PLUS) return primitiveTypes.has(readWord(input, start))
  return (
    isDigit(c) ||
    c === QUOTE ||
    c === APOSTROPHE ||
    c === PAREN_OPEN ||
    c === BRACKET_OPEN ||
    c === BANG ||
    c === TILDE
  )
}

const slashyKeywords = new Set(['return', 'case', 'in', 'assert', 'throw', 'else', 'yield'])

function allowsSlashy(input: InputStream): boolean {
  let offset = -1
  while (isSpace(peek(input, offset))) offset--
  const c = peek(input, offset)
  if (isIdentifierChar(c)) {
    let word = ''
    for (let ch = c; isIdentifierChar(ch); ch = peek(input, --offset)) {
      word = String.fromCharCode(ch) + word
    }
    return slashyKeywords.has(word)
  }
  return (
    c !== PAREN_CLOSE && c !== BRACKET_CLOSE && c !== BRACE_CLOSE && c !== QUOTE && c !== APOSTROPHE
  )
}

function previousCodeChar(input: InputStream): number {
  let offset = -1
  while (true) {
    while (isSpace(peek(input, offset)) || isLineBreak(peek(input, offset))) offset--
    if (peek(input, offset) !== SLASH || peek(input, offset - 1) !== ASTERISK) break
    offset -= 2
    while (
      peek(input, offset) >= 0 &&
      !(peek(input, offset) === ASTERISK && peek(input, offset - 1) === SLASH)
    )
      offset--
    offset -= 2
  }
  let start = offset
  while (peek(input, start - 1) >= 0 && !isLineBreak(peek(input, start - 1))) start--
  let quote = 0
  for (let i = start; i < offset; i++) {
    const c = peek(input, i)
    if (quote) {
      if (c === BACKSLASH) i++
      else if (c === quote) quote = 0
    } else if (c === QUOTE || c === APOSTROPHE) {
      quote = c
    } else if (c === SLASH && peek(input, i + 1) === SLASH) {
      offset = i - 1
      while (isSpace(peek(input, offset))) offset--
      break
    }
  }
  return peek(input, offset)
}

function previousChar(input: InputStream): number {
  let offset = -1
  while (isSpace(peek(input, offset))) offset--
  return peek(input, offset)
}

function startsChain(input: InputStream): boolean {
  const prev = previousChar(input)
  if (prev !== PAREN_CLOSE && prev !== BRACE_CLOSE) return false
  const word = readWord(input, 0)
  if (!isWordStart(word)) return false
  const after = skipSpaces(input, word.length)
  const c = peek(input, after)
  if (c === PAREN_OPEN || c === BRACE_OPEN) return true
  if (after === word.length) return false
  const next = readWord(input, after)
  return (
    c === QUOTE ||
    c === APOSTROPHE ||
    isDigit(c) ||
    (isIdentifierStart(c) && !commandStoppers.has(next))
  )
}

function lineStartsWithCase(input: InputStream): boolean {
  let offset = -1
  while (peek(input, offset) >= 0 && !isLineBreak(peek(input, offset))) offset--
  return readWord(input, skipSpaces(input, offset + 1)) === 'case'
}

function isArrow(input: InputStream, offset: number): boolean {
  return peek(input, offset) === DASH && peek(input, offset + 1) === GREATER_THAN
}

function startsLambda(input: InputStream): boolean {
  if (peek(input, 0) === PAREN_OPEN) {
    let depth = 0
    for (let offset = 0; ; offset++) {
      const c = peek(input, offset)
      if (c < 0 || isLineBreak(c)) return false
      if (c === PAREN_OPEN) depth++
      else if (c === PAREN_CLOSE && --depth === 0)
        return isArrow(input, skipSpaces(input, offset + 1))
    }
  }
  const word = readWord(input, 0)
  if (!isWordStart(word) || !isArrow(input, skipSpaces(input, word.length))) return false
  return !lineStartsWithCase(input)
}

function negatedKeyword(input: InputStream, word: string): boolean {
  return readWord(input, 1) === word
}

function sealedLength(input: InputStream): number {
  return peek(input, 3) === DASH && readWord(input, 4) === 'sealed' ? 10 : 0
}

function contextualKeyword(input: InputStream, stack: Stack, word: string): void {
  if (
    word === 'trait' &&
    stack.canShift(terms.traitKeyword) &&
    readName(input, skipSpaces(input, 5)) > 0
  ) {
    input.acceptToken(terms.traitKeyword, word.length)
  } else if (word === 'permits' && stack.canShift(terms.permitsKeyword)) {
    input.acceptToken(terms.permitsKeyword, word.length)
  } else if ((word === 'sealed' || word === 'non') && stack.canShift(terms.sealedKeyword)) {
    const length = word === 'non' ? sealedLength(input) : word.length
    if (length > 0 && isIdentifierStart(peek(input, skipSpaces(input, length)))) {
      input.acceptToken(terms.sealedKeyword, length)
    }
  } else if (word === 'var' && stack.canShift(terms.varKeyword)) {
    if (readName(input, skipSpaces(input, 3)) > 3) input.acceptToken(terms.varKeyword, 3)
  } else if (word === 'yield' && stack.canShift(terms.yieldKeyword)) {
    const next = peek(input, skipSpaces(input, 5))
    if (skipSpaces(input, 5) > 5 && next !== EQUALS && next !== DOT && next !== PAREN_OPEN) {
      input.acceptToken(terms.yieldKeyword, 5)
    }
  } else if (word === 'record' && stack.canShift(terms.recordKeyword)) {
    const name = skipSpaces(input, word.length)
    const end = readName(input, name)
    if (end < 0 || name === word.length) return
    const c = peek(input, skipSpaces(input, end))
    if (c === PAREN_OPEN || c === LESS_THAN) input.acceptToken(terms.recordKeyword, word.length)
  }
}

function symbolToken(input: InputStream, stack: Stack, c: number): void {
  switch (c) {
    case SLASH: {
      const next = peek(input, 1)
      if (next === SLASH || next === ASTERISK) return
      if (stack.canShift(terms.slashyStart) && allowsSlashy(input)) {
        input.acceptToken(terms.slashyStart, 1)
      }
      return
    }
    case LESS_THAN:
      if (stack.canShift(terms.typeArgsOpen) && scanGenerics(input, 0) > 0) {
        input.acceptToken(terms.typeArgsOpen, 1)
      }
      return
    case GREATER_THAN:
      if (stack.canShift(terms.typeArgsClose)) input.acceptToken(terms.typeArgsClose, 1)
      return
    case BANG:
      if (stack.canShift(terms.notInstanceof) && negatedKeyword(input, 'instanceof')) {
        input.acceptToken(terms.notInstanceof, 11)
      } else if (stack.canShift(terms.notIn) && negatedKeyword(input, 'in')) {
        input.acceptToken(terms.notIn, 3)
      }
      return
    case BRACE_OPEN:
      if (stack.canShift(terms.blockBrace) && !closureHasParameters(input, 1)) {
        input.acceptToken(terms.blockBrace, 1)
      } else if (stack.canShift(terms.arrayBrace)) input.acceptToken(terms.arrayBrace, 1)
      return
    case PAREN_OPEN:
      if (stack.canShift(terms.lambdaMark) && startsLambda(input))
        input.acceptToken(terms.lambdaMark)
      else if (stack.canShift(terms.castOpen) && startsCast(input))
        input.acceptToken(terms.castOpen, 1)
      return
    case SEMICOLON:
      if (stack.canShift(terms.elseSemi) && readWord(input, skipTrivia(input, 1)) === 'else') {
        input.acceptToken(terms.elseSemi, 1)
      }
      return
  }
}

export const syntax: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = peek(input, 0)
    if (c < 0 || isSpace(c) || isLineBreak(c)) return
    if (c === DOLLAR && peek(input, 1) === SLASH) {
      if (stack.canShift(terms.dollarSlashyStart)) input.acceptToken(terms.dollarSlashyStart, 2)
      else if (stack.canShift(terms.cmdStart)) input.acceptToken(terms.cmdStart)
      return
    }
    if (!isIdentifierChar(c) && c !== QUOTE && c !== APOSTROPHE) {
      symbolToken(input, stack, c)
      if (c !== DASH) return
    }
    if (stack.canShift(terms.paramsMark) && closureHasParameters(input, 0)) {
      input.acceptToken(terms.paramsMark)
      return
    }
    if (!isIdentifierChar(c) && c !== QUOTE && c !== APOSTROPHE) return
    if (stack.canShift(terms.lambdaMark) && startsLambda(input)) {
      input.acceptToken(terms.lambdaMark)
      return
    }
    if (stack.canShift(terms.chainMark) && startsChain(input)) {
      input.acceptToken(terms.chainMark)
      return
    }
    if (stack.canShift(terms.cmdStart) && startsCommandArgument(input)) {
      input.acceptToken(terms.cmdStart)
      return
    }
    if (!isIdentifierStart(c)) return
    if (stack.canShift(terms.typeMark) && typedName(input, true)) {
      input.acceptToken(terms.typeMark)
      return
    }
    if (stack.canShift(terms.declMark) && typedName(input, false)) {
      input.acceptToken(terms.declMark)
      return
    }
    contextualKeyword(input, stack, readWord(input, 0))
  },
  { contextual: true },
)
