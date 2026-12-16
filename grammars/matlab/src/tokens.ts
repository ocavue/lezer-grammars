import type { InputStream, Stack } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  ASTERISK,
  BACKSLASH,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARET,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  DASH,
  DIGIT_NINE,
  DIGIT_ONE,
  DIGIT_ZERO,
  DOT,
  EQUALS,
  EXCLAMATION,
  GREATER_THAN,
  HASH,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_B,
  LOWERCASE_D,
  LOWERCASE_E,
  LOWERCASE_F,
  LOWERCASE_I,
  LOWERCASE_J,
  LOWERCASE_X,
  LOWERCASE_Z,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PERCENT,
  PIPE,
  PLUS,
  SEMICOLON,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_F,
  UPPERCASE_Z,
} from './unicode.ts'

const PAREN = 0
const MATRIX = 1

class Brackets {
  kind: number
  parent: Brackets | null
  depth: number
  hash: number

  constructor(kind: number, parent: Brackets | null) {
    this.kind = kind
    this.parent = parent
    this.depth = parent ? parent.depth + 1 : 0
    this.hash = parent ? (parent.hash * 3 + kind + 1) % 1_000_000_007 : 0
  }
}

const ROOT = new Brackets(-1, null)

export const trackBrackets: ContextTracker<Brackets> = new ContextTracker<Brackets>({
  start: ROOT,
  shift(context, term) {
    if (term === terms.parenOpen || term === terms.braceIndexOpen) {
      return new Brackets(PAREN, context)
    }
    if (term === terms.bracketOpen || term === terms.cellOpen) {
      return new Brackets(MATRIX, context)
    }
    if (term === terms.parenClose || term === terms.bracketClose || term === terms.braceClose) {
      return context.parent ?? context
    }
    return context
  },
  hash: (context) => context.hash,
  strict: false,
})

const isSpace = (c: number): boolean => c === SPACE || c === TAB
const isLineEnd = (c: number): boolean => c === NEWLINE || c === CARRIAGE_RETURN || c < 0
const isDigit = (c: number): boolean => c >= DIGIT_ZERO && c <= DIGIT_NINE
function isLetter(c: number): boolean {
  return (
    (c >= LOWERCASE_A && c <= LOWERCASE_Z) ||
    (c >= UPPERCASE_A && c <= UPPERCASE_Z) ||
    c === UNDERSCORE
  )
}
const isWordChar = (c: number): boolean => isLetter(c) || isDigit(c)
function isHexDigit(c: number): boolean {
  return (
    isDigit(c) || (c >= LOWERCASE_A && c <= LOWERCASE_F) || (c >= UPPERCASE_A && c <= UPPERCASE_F)
  )
}

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function lineEnd(input: InputStream, from: number): number {
  let i = from
  while (!isLineEnd(peek(input, i))) i++
  return i
}

function skipSpaces(input: InputStream, from: number): number {
  let i = from
  while (isSpace(peek(input, i))) i++
  return i
}

function isContinuation(input: InputStream, at: number): boolean {
  return peek(input, at) === DOT && peek(input, at + 1) === DOT && peek(input, at + 2) === DOT
}

function lineStartIndent(input: InputStream): number {
  let i = -1
  while (isSpace(peek(input, i))) i--
  const c = peek(input, i)
  return c === NEWLINE || c === CARRIAGE_RETURN || c < 0 ? -i - 1 : -1
}

function blockMarker(input: InputStream, at: number): number {
  const i = skipSpaces(input, at)
  const c = peek(input, i)
  if (c !== PERCENT && c !== HASH) return 0
  const d = peek(input, i + 1)
  if (d !== BRACE_OPEN && d !== BRACE_CLOSE) return 0
  if (!isLineEnd(peek(input, skipSpaces(input, i + 2)))) return 0
  return d === BRACE_OPEN ? 1 : -1
}

function nextLine(input: InputStream, from: number): number {
  const end = lineEnd(input, from)
  const c = peek(input, end)
  if (c < 0) return -1
  if (c === CARRIAGE_RETURN && peek(input, end + 1) === NEWLINE) return end + 2
  return end + 1
}

export const commentTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  const c = input.next
  if (c === PERCENT || c === HASH) {
    if (lineStartIndent(input) >= 0) {
      if (blockMarker(input, 0) === 1) {
        let depth = 1
        let line = nextLine(input, 0)
        while (line >= 0) {
          const marker = blockMarker(input, line)
          depth += marker
          if (depth === 0) {
            input.acceptToken(terms.BlockComment, lineEnd(input, line))
            return
          }
          line = nextLine(input, line)
        }
        let end = 0
        let at = 0
        while (at >= 0) {
          end = lineEnd(input, at)
          at = nextLine(input, at)
        }
        input.acceptToken(terms.BlockComment, end)
        return
      }
      if (c === PERCENT && peek(input, 1) === PERCENT) {
        const after = peek(input, 2)
        if (isSpace(after) || isLineEnd(after)) {
          input.acceptToken(terms.SectionHeader, lineEnd(input, 0))
          return
        }
      }
    }
    input.acceptToken(terms.Comment, lineEnd(input, 0))
    return
  }
  if (c === DOT && isContinuation(input, 0)) {
    const end = lineEnd(input, 3)
    const after = peek(input, end)
    if (after === CARRIAGE_RETURN && peek(input, end + 1) === NEWLINE) {
      input.acceptToken(terms.LineContinuation, end + 2)
    } else {
      input.acceptToken(terms.LineContinuation, after < 0 ? end : end + 1)
    }
  }
})

export const newlineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    let length = 0
    if (input.next === NEWLINE) length = 1
    else if (input.next === CARRIAGE_RETURN) length = peek(input, 1) === NEWLINE ? 2 : 1
    if (length === 0) return
    const context = stack.context as Brackets
    if (context.kind === PAREN) input.acceptToken(terms.parenNewline, length)
    else if (context.kind === MATRIX) input.acceptToken(terms.rowNewline, length)
    else input.acceptToken(terms.newline, length)
  },
  { contextual: true },
)

function startsElement(c: number, next: number): boolean {
  switch (c) {
    case DOT: {
      return isDigit(next)
    }
    case PLUS:
    case DASH: {
      return !isSpace(next) && !isLineEnd(next) && next !== EQUALS
    }
    case TILDE:
    case EXCLAMATION: {
      return next !== EQUALS
    }
    case COMMA:
    case SEMICOLON:
    case BRACKET_CLOSE:
    case BRACE_CLOSE:
    case PAREN_CLOSE:
    case PERCENT:
    case HASH:
    case ASTERISK:
    case SLASH:
    case BACKSLASH:
    case CARET:
    case PIPE:
    case AMPERSAND:
    case LESS_THAN:
    case GREATER_THAN:
    case EQUALS:
    case COLON: {
      return false
    }
    default: {
      return !isLineEnd(c)
    }
  }
}

export const separatorTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!isSpace(input.next)) return
    if ((stack.context as Brackets).kind !== MATRIX) return
    if (!stack.canShift(terms.elementSep)) return
    const length = skipSpaces(input, 0)
    let i = length
    while (isContinuation(input, i)) {
      const next = nextLine(input, i)
      if (next < 0) return
      i = skipSpaces(input, next)
    }
    if (startsElement(peek(input, i), peek(input, i + 1))) {
      input.acceptToken(terms.elementSep, length)
    }
  },
  { contextual: true },
)

const operatorsTwo = new Set([
  '==',
  '~=',
  '!=',
  '<=',
  '>=',
  '&&',
  '||',
  '.*',
  './',
  '.\\',
  '.^',
  '+=',
  '-=',
  '*=',
  '/=',
])
const operatorsOne = new Set(['+', '-', '*', '/', '\\', '^', '<', '>', '&', '|', ':'])

function looksLikeCommand(input: InputStream, length: number): boolean {
  if (!isSpace(peek(input, length))) return false
  const i = skipSpaces(input, length)
  const c = peek(input, i)
  if (isLineEnd(c) || c === SEMICOLON || c === COMMA || c === PERCENT || c === HASH) return false
  if (c === PAREN_OPEN || isContinuation(input, i)) return false
  if (c === EQUALS && peek(input, i + 1) !== EQUALS) return false
  const pair =
    String.fromCodePoint(c) +
    (peek(input, i + 1) < 0 ? '' : String.fromCodePoint(peek(input, i + 1)))
  let operator = 0
  if (operatorsTwo.has(pair)) operator = 2
  else if (operatorsOne.has(String.fromCodePoint(c))) operator = 1
  if (operator === 0) return true
  const after = peek(input, i + operator)
  return !isSpace(after) && !isLineEnd(after)
}

const hardKeywords = new Map<string, number>([
  ['if', terms.ifKeyword],
  ['elseif', terms.elseifKeyword],
  ['else', terms.elseKeyword],
  ['for', terms.forKeyword],
  ['parfor', terms.parforKeyword],
  ['while', terms.whileKeyword],
  ['switch', terms.switchKeyword],
  ['case', terms.caseKeyword],
  ['otherwise', terms.otherwiseKeyword],
  ['try', terms.tryKeyword],
  ['catch', terms.catchKeyword],
  ['break', terms.breakKeyword],
  ['continue', terms.continueKeyword],
  ['return', terms.returnKeyword],
  ['global', terms.globalKeyword],
  ['persistent', terms.persistentKeyword],
  ['spmd', terms.spmdKeyword],
  ['classdef', terms.classdefKeyword],
  ['endif', terms.endKeyword],
  ['endfor', terms.endKeyword],
  ['endparfor', terms.endKeyword],
  ['endwhile', terms.endKeyword],
  ['endswitch', terms.endKeyword],
  ['endfunction', terms.endKeyword],
  ['end_try_catch', terms.endKeyword],
  ['endspmd', terms.endKeyword],
  ['endclassdef', terms.endKeyword],
  ['endproperties', terms.endKeyword],
  ['endmethods', terms.endKeyword],
  ['endevents', terms.endKeyword],
  ['endenumeration', terms.endKeyword],
])

const blockKeywords = new Map<string, number>([
  ['arguments', terms.argumentsKeyword],
  ['properties', terms.propertiesKeyword],
  ['methods', terms.methodsKeyword],
  ['events', terms.eventsKeyword],
  ['enumeration', terms.enumerationKeyword],
])

export function keywords(value: unknown, stack: unknown): number {
  if (value === 'end') {
    if (((stack as Stack).context as Brackets).depth > 0) return terms.End
    return (stack as Stack).canShift(terms.endKeyword) ? terms.endKeyword : -1
  }
  const term = hardKeywords.get(value as string)
  return term !== undefined && (stack as Stack).canShift(term) ? term : -1
}

function readCommandArgument(input: InputStream): number {
  let i = 0
  let depth = 0
  while (true) {
    const c = peek(input, i)
    if (isLineEnd(c) || c === PERCENT) return i
    if (depth === 0 && (isSpace(c) || c === COMMA || c === SEMICOLON)) return i
    if (c === PAREN_OPEN) {
      depth++
      i++
    } else if (c === PAREN_CLOSE) {
      if (depth > 0) depth--
      i++
    } else if (c === SINGLE_QUOTE) {
      i++
      while (true) {
        const d = peek(input, i)
        if (isLineEnd(d)) return i
        i++
        if (d === SINGLE_QUOTE) {
          if (peek(input, i) !== SINGLE_QUOTE) break
          i++
        }
      }
    } else {
      i++
    }
  }
}

const SIGNATURE_LOOKAHEAD_LINES = 50

function isSignatureOnly(input: InputStream): boolean {
  const indent = lineStartIndent(input)
  let line = nextLine(input, 0)
  for (let n = 0; n < SIGNATURE_LOOKAHEAD_LINES && line >= 0; n++) {
    const start = skipSpaces(input, line)
    const c = peek(input, start)
    if (isLineEnd(c) || c === PERCENT || c === HASH) {
      line = nextLine(input, line)
      continue
    }
    let word = ''
    for (let i = start; isWordChar(peek(input, i)); i++)
      word += String.fromCodePoint(peek(input, i))
    if (isWordChar(peek(input, start + word.length))) return false
    return word === 'function' || (word === 'end' && start - line < indent)
  }
  return false
}

export const wordTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    if (c === EXCLAMATION && peek(input, 1) !== EQUALS && stack.canShift(terms.ShellEscape)) {
      input.acceptToken(terms.ShellEscape, lineEnd(input, 0))
      return
    }
    if (stack.canShift(terms.CommandArgument)) {
      const length = readCommandArgument(input)
      if (length > 0) input.acceptToken(terms.CommandArgument, length)
      return
    }
    if (!isLetter(c)) return
    let length = 1
    while (isWordChar(peek(input, length))) length++
    let word = ''
    for (let i = 0; i < length; i++) word += String.fromCodePoint(peek(input, i))

    if (word === 'function') {
      if (stack.canShift(terms.signatureFunction) && isSignatureOnly(input)) {
        input.acceptToken(terms.signatureFunction, length)
        return
      }
      const nested = stack.canShift(terms.nestedFunction) && lineStartIndent(input) > 0
      input.acceptToken(nested ? terms.nestedFunction : terms.topFunction, length)
      return
    }
    const block = blockKeywords.get(word)
    if (block !== undefined && stack.canShift(block)) {
      if (word !== 'arguments') {
        input.acceptToken(block, length)
        return
      }
      const i = skipSpaces(input, length)
      const next = peek(input, i)
      if (isLineEnd(next) || next === PERCENT || (next === PAREN_OPEN && i > length)) {
        input.acceptToken(block, length)
        return
      }
    }
    if (word === 'end' || hardKeywords.has(word)) return
    if (stack.canShift(terms.CommandName) && looksLikeCommand(input, length)) {
      input.acceptToken(terms.CommandName, length)
    }
  },
  { contextual: true },
)

export const quoteTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== SINGLE_QUOTE) return
    const spaced = isSpace(peek(input, -1))
    if (
      stack.canShift(terms.transpose) &&
      !(spaced && (stack.context as Brackets).kind === MATRIX)
    ) {
      input.acceptToken(terms.transpose, 1)
      return
    }
    let i = 1
    while (true) {
      const c = peek(input, i)
      if (isLineEnd(c)) break
      i++
      if (c === SINGLE_QUOTE) {
        if (peek(input, i) !== SINGLE_QUOTE) break
        i++
      }
    }
    input.acceptToken(terms.charString, i)
  },
  { contextual: true },
)

export const numberTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  const c = input.next
  if (!isDigit(c) && !(c === DOT && isDigit(peek(input, 1)))) return
  let i = 0
  const radix = peek(input, 1) | 32
  if (c === DIGIT_ZERO && (radix === LOWERCASE_X || radix === LOWERCASE_B)) {
    i = 2
    const valid =
      radix === LOWERCASE_X ? isHexDigit : (d: number) => d === DIGIT_ZERO || d === DIGIT_ONE
    while (valid(peek(input, i))) i++
    while (isWordChar(peek(input, i))) i++
    input.acceptToken(terms.Number, i)
    return
  }
  while (isDigit(peek(input, i))) i++
  if (peek(input, i) === DOT) {
    const next = peek(input, i + 1)
    const operator =
      next === ASTERISK ||
      next === SLASH ||
      next === BACKSLASH ||
      next === CARET ||
      next === SINGLE_QUOTE
    if (!operator && !(next === DOT && peek(input, i + 2) === DOT)) {
      i++
      while (isDigit(peek(input, i))) i++
    }
  }
  const e = peek(input, i)
  if ((e | 32) === LOWERCASE_E || (e | 32) === LOWERCASE_D) {
    let j = i + 1
    if (peek(input, j) === PLUS || peek(input, j) === DASH) j++
    if (isDigit(peek(input, j))) {
      i = j
      while (isDigit(peek(input, i))) i++
    }
  }
  const imag = peek(input, i) | 32
  if ((imag === LOWERCASE_I || imag === LOWERCASE_J) && !isWordChar(peek(input, i + 1))) i++
  input.acceptToken(terms.Number, i)
})

export const bracketTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    switch (input.next) {
      case PAREN_OPEN: {
        input.acceptToken(terms.parenOpen, 1)
        break
      }
      case PAREN_CLOSE: {
        input.acceptToken(terms.parenClose, 1)
        break
      }
      case BRACKET_OPEN: {
        input.acceptToken(terms.bracketOpen, 1)
        break
      }
      case BRACKET_CLOSE: {
        input.acceptToken(terms.bracketClose, 1)
        break
      }
      case BRACE_OPEN: {
        input.acceptToken(
          stack.canShift(terms.braceIndexOpen) ? terms.braceIndexOpen : terms.cellOpen,
          1,
        )
        break
      }
      case BRACE_CLOSE: {
        input.acceptToken(terms.braceClose, 1)
        break
      }
    }
  },
  { contextual: true },
)
