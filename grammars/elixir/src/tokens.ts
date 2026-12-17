import { trackNestingWith, type Nested } from '@lezer-grammars/nesting'
import type { InputStream, Stack } from '@lezer/lr'
import { type ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  ANGLE_CLOSE,
  ANGLE_OPEN,
  BACKSLASH,
  BANG,
  BRACE_CLOSE,
  BYTE_ORDER_MARK,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  DASH,
  DIGIT_NINE,
  DIGIT_ZERO,
  DOT,
  DOUBLE_QUOTE,
  HASH,
  LOWERCASE_A,
  LOWERCASE_F,
  LOWERCASE_U,
  LOWERCASE_X,
  LOWERCASE_R,
  LOWERCASE_Z,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PIPE,
  PLUS,
  QUESTION,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_F,
  UPPERCASE_R,
  UPPERCASE_Z,
} from './unicode.ts'

interface Frame {
  close: number
  triple: boolean
  interpolate: boolean
  parent: Frame | null
}

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || char === NEWLINE || char === CARRIAGE_RETURN
}

function isDigit(char: number): boolean {
  return char >= DIGIT_ZERO && char <= DIGIT_NINE
}

function isUpper(char: number): boolean {
  return char >= UPPERCASE_A && char <= UPPERCASE_Z
}

function isLower(char: number): boolean {
  return char >= LOWERCASE_A && char <= LOWERCASE_Z
}

function isIdentifierStart(char: number): boolean {
  return (
    isUpper(char) ||
    isLower(char) ||
    char === UNDERSCORE ||
    (char >= 128 && char !== BYTE_ORDER_MARK)
  )
}

function isIdentifierChar(char: number): boolean {
  return isIdentifierStart(char) || isDigit(char)
}

function closingOf(char: number): number {
  switch (char) {
    case PAREN_OPEN:
      return PAREN_CLOSE
    case BRACKET_OPEN:
      return BRACKET_CLOSE
    case BRACE_OPEN:
      return BRACE_CLOSE
    case ANGLE_OPEN:
      return ANGLE_CLOSE
    default:
      return char
  }
}

function isSigilDelimiter(char: number): boolean {
  return (
    char === SLASH ||
    char === PIPE ||
    char === DOUBLE_QUOTE ||
    char === SINGLE_QUOTE ||
    char === PAREN_OPEN ||
    char === BRACKET_OPEN ||
    char === BRACE_OPEN ||
    char === ANGLE_OPEN
  )
}

function isTriple(input: InputStream, offset: number): boolean {
  const quote = peek(input, offset)
  if (quote !== DOUBLE_QUOTE && quote !== SINGLE_QUOTE) return false
  if (peek(input, offset + 1) !== quote || peek(input, offset + 2) !== quote) return false
  let end = offset + 3
  while (peek(input, end) === SPACE || peek(input, end) === TAB) end++
  const next = peek(input, end)
  return next === NEWLINE || next === CARRIAGE_RETURN
}

function frameFromEnd(input: InputStream, end: number, term: number, parent: Frame | null): Frame {
  const at = (position: number): number => peek(input, position - input.pos)
  const delimiter = at(end - 1)
  const triple =
    end >= 3 &&
    at(end - 2) === delimiter &&
    at(end - 3) === delimiter &&
    isTriple(input, end - 3 - input.pos)
  let interpolate = true
  if (term === terms.sigilStart || term === terms.regexStart) {
    let position = end - (triple ? 3 : 1) - 1
    while (position > 0 && at(position - 1) !== TILDE) position--
    interpolate = isLower(at(position))
  }
  return { close: closingOf(delimiter), triple, interpolate, parent }
}

const startTerms = new Set([
  terms.stringStart,
  terms.charlistStart,
  terms.atomStart,
  terms.sigilStart,
  terms.regexStart,
])

const endTerms = new Set([terms.stringEnd, terms.labelEnd, terms.sigilEnd])

export const trackContext: ContextTracker<Nested<Frame | null>> = trackNestingWith<Frame | null>(
  { openers: ['(', '[', '{', '#{', 'do', 'fn'], closers: [')', ']', '}', 'end'], recovery: true },
  {
    start: null,
    shift: (frame, term, stack, input) => {
      if (startTerms.has(term)) return frameFromEnd(input, stack.pos, term, frame)
      if (endTerms.has(term)) return frame?.parent ?? null
      return frame
    },
    hash: (frame) => {
      let hash = 0
      for (let current = frame; current; current = current.parent) {
        hash =
          (hash * 31 +
            current.close * 4 +
            (current.triple ? 2 : 0) +
            (current.interpolate ? 1 : 0)) %
          0x7fffffff
      }
      return hash
    },
  },
)

const contextual = { contextual: true }

function isHex(char: number): boolean {
  return (
    isDigit(char) ||
    (char >= LOWERCASE_A && char <= LOWERCASE_F) ||
    (char >= UPPERCASE_A && char <= UPPERCASE_F)
  )
}

function escapeLength(input: InputStream, offset: number): number {
  const next = peek(input, offset + 1)
  if (next < 0) return 1
  if (next === LOWERCASE_X) {
    let end = offset + 2
    while (end < offset + 4 && isHex(peek(input, end))) end++
    return end - offset
  }
  if (next === LOWERCASE_U) {
    if (peek(input, offset + 2) === BRACE_OPEN) {
      let end = offset + 3
      while (isHex(peek(input, end))) end++
      return peek(input, end) === BRACE_CLOSE ? end + 1 - offset : end - offset
    }
    let end = offset + 2
    while (end < offset + 6 && isHex(peek(input, end))) end++
    return end - offset
  }
  return 2
}

function isLineStart(input: InputStream, offset: number): boolean {
  let back = offset - 1
  while (peek(input, back) === SPACE || peek(input, back) === TAB) back--
  const char = peek(input, back)
  return char < 0 || char === NEWLINE
}

function closeLength(input: InputStream, offset: number, frame: Frame): number {
  if (frame.triple) {
    if (!isLineStart(input, offset)) return 0
    let end = offset
    while (peek(input, end) === SPACE || peek(input, end) === TAB) end++
    for (let index = 0; index < 3; index++) {
      if (peek(input, end + index) !== frame.close) return 0
    }
    return end + 3 - offset
  }
  return peek(input, offset) === frame.close ? 1 : 0
}

function modifiersLength(input: InputStream, offset: number): number {
  let end = offset
  while (isLower(peek(input, end)) || isUpper(peek(input, end)) || isDigit(peek(input, end))) end++
  return end - offset
}

export const stringTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const frame = (stack.context as Nested<Frame | null>).value
  if (!frame || !stack.canShift(terms.stringContent)) return
  const char = input.next
  if (char < 0) return
  const close = closeLength(input, 0, frame)
  if (close > 0) {
    if (stack.canShift(terms.sigilEnd)) {
      return input.acceptToken(terms.sigilEnd, close + modifiersLength(input, close))
    }
    if (
      !frame.triple &&
      peek(input, 1) === COLON &&
      isSpace(peek(input, 2)) &&
      stack.canShift(terms.labelEnd)
    ) {
      return input.acceptToken(terms.labelEnd, 2)
    }
    return input.acceptToken(terms.stringEnd, close)
  }
  if (char === BACKSLASH) {
    if (frame.interpolate) return input.acceptToken(terms.Escape, escapeLength(input, 0))
    const next = peek(input, 1)
    if (next === frame.close || next === BACKSLASH) return input.acceptToken(terms.Escape, 2)
  }
  if (char === HASH && frame.interpolate && peek(input, 1) === BRACE_OPEN) {
    return input.acceptToken(terms.interpolationStart, 2)
  }
  let end = 0
  while (true) {
    const next = peek(input, end)
    if (next < 0) break
    if (end > 0 && closeLength(input, end, frame) > 0) break
    if (next === BACKSLASH) {
      if (frame.interpolate) break
      const after = peek(input, end + 1)
      if (after === frame.close || after === BACKSLASH) break
    }
    if (next === HASH && frame.interpolate && peek(input, end + 1) === BRACE_OPEN) break
    end++
    if (next === NEWLINE) break
  }
  input.acceptToken(terms.stringContent, Math.max(end, 1))
}, contextual)

function matchesWord(input: InputStream, offset: number, word: string): boolean {
  for (let index = 0; index < word.length; index++) {
    if (peek(input, offset + index) !== word.charCodeAt(index)) return false
  }
  return !isIdentifierChar(peek(input, offset + word.length))
}

const continuationOperators = [
  '|>',
  '||',
  '|',
  '&&',
  '++',
  '<>',
  '==',
  '!=',
  '=~',
  '=>',
  '::',
  '..',
  '**',
  '*',
  '\\\\',
  '<-',
  '>=',
  '<=',
  '~>',
  '<~',
]

const continuationWords = ['when', 'and', 'or', 'in']

function continuesExpression(input: InputStream): boolean {
  let offset = 1
  while (true) {
    const char = peek(input, offset)
    if (isSpace(char)) offset++
    else if (char === HASH) {
      while (peek(input, offset) >= 0 && peek(input, offset) !== NEWLINE) offset++
    } else break
  }
  for (const operator of continuationOperators) {
    let matched = true
    for (let index = 0; index < operator.length; index++) {
      if (peek(input, offset + index) !== operator.charCodeAt(index)) {
        matched = false
        break
      }
    }
    if (matched) return true
  }
  return continuationWords.some((word) => matchesWord(input, offset, word))
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (input.next !== NEWLINE) return
  const significant = stack.canShift(terms.newline) && !continuesExpression(input)
  input.acceptToken(significant ? terms.newline : terms.ignoredNewline, 1)
}, contextual)

const keywords = new Map<string, number>([
  ['fn', terms.fnKeyword],
  ['when', terms.whenKeyword],
  ['in', terms.inKeyword],
  ['and', terms.andKeyword],
  ['or', terms.orKeyword],
  ['true', terms.trueKeyword],
  ['false', terms.falseKeyword],
  ['nil', terms.nilKeyword],
])

const blockKeywords = new Map<string, number>([
  ['else', terms.elseKeyword],
  ['after', terms.afterKeyword],
  ['rescue', terms.rescueKeyword],
  ['catch', terms.catchKeyword],
])

const functionDefinitions = new Set([
  'def',
  'defp',
  'defmacro',
  'defmacrop',
  'defguard',
  'defguardp',
  'defn',
  'defnp',
  'defdelegate',
])

const specialNames = new Map<string, number>([
  ['defmodule', terms.DefinitionKeyword],
  ['defprotocol', terms.DefinitionKeyword],
  ['defimpl', terms.DefinitionKeyword],
  ['defstruct', terms.DefinitionKeyword],
  ['defexception', terms.DefinitionKeyword],
  ['defoverridable', terms.DefinitionKeyword],
  ['if', terms.ControlKeyword],
  ['unless', terms.ControlKeyword],
  ['case', terms.ControlKeyword],
  ['cond', terms.ControlKeyword],
  ['with', terms.ControlKeyword],
  ['for', terms.ControlKeyword],
  ['receive', terms.ControlKeyword],
  ['try', terms.ControlKeyword],
  ['raise', terms.ControlKeyword],
  ['reraise', terms.ControlKeyword],
  ['throw', terms.ControlKeyword],
  ['quote', terms.ControlKeyword],
  ['unquote', terms.ControlKeyword],
  ['unquote_splicing', terms.ControlKeyword],
  ['import', terms.ModuleKeyword],
  ['alias', terms.ModuleKeyword],
  ['require', terms.ModuleKeyword],
  ['use', terms.ModuleKeyword],
])

const operatorNames = [
  '===',
  '!==',
  '...',
  '\\\\',
  '<-',
  '=>',
  '::',
  '<<<',
  '>>>',
  '<<~',
  '~>>',
  '<~>',
  '+++',
  '---',
  '&&&',
  '|||',
  '^^^',
  '~~~',
  '++',
  '--',
  '<>',
  '..',
  '==',
  '!=',
  '=~',
  '<=',
  '>=',
  '&&',
  '||',
  '|>',
  '<~',
  '~>',
  '**',
  '+',
  '-',
  '*',
  '/',
  '<',
  '>',
  '!',
  '|',
  '@',
  '=',
  '&',
  '^',
  '.',
]

function operatorNameLength(input: InputStream): number {
  for (const operator of operatorNames) {
    let matched = true
    for (let index = 0; index < operator.length; index++) {
      if (peek(input, index) !== operator.charCodeAt(index)) {
        matched = false
        break
      }
    }
    if (matched) return operator.length
  }
  return 0
}

function isFunctionHeadEnd(input: InputStream, offset: number): boolean {
  const next = peek(input, offset)
  if (next === PAREN_OPEN) return true
  while (peek(input, offset) === SPACE || peek(input, offset) === TAB) offset++
  const char = peek(input, offset)
  return (
    char < 0 ||
    char === COMMA ||
    char === NEWLINE ||
    char === CARRIAGE_RETURN ||
    char === HASH ||
    matchesWord(input, offset, 'do') ||
    matchesWord(input, offset, 'when')
  )
}

function isKeywordColon(input: InputStream, offset: number): boolean {
  if (peek(input, offset) !== COLON) return false
  const next = peek(input, offset + 1)
  return next < 0 || isSpace(next)
}

export const wordTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const first = input.next
  if (!isIdentifierStart(first)) {
    const length = operatorNameLength(input)
    if (length > 0 && isKeywordColon(input, length) && stack.canShift(terms.Keyword)) {
      input.acceptToken(terms.Keyword, length + 1)
    } else if (
      length > 0 &&
      peek(input, length) === PAREN_OPEN &&
      stack.canShift(terms.PropertyName)
    ) {
      input.acceptToken(terms.PropertyName, length)
    } else if (
      first === DOT &&
      peek(input, 1) === DOT &&
      peek(input, 2) === DOT &&
      stack.canShift(terms.VariableName)
    ) {
      input.acceptToken(terms.VariableName, 3)
    }
    return
  }
  let end = 1
  while (isIdentifierChar(peek(input, end))) end++
  if (peek(input, end) === QUESTION || peek(input, end) === BANG) end++
  if (isKeywordColon(input, end)) {
    if (stack.canShift(terms.Keyword)) return input.acceptToken(terms.Keyword, end + 1)
  }
  if (isUpper(first)) {
    while (peek(input, end) === DOT && isUpper(peek(input, end + 1))) {
      end += 2
      while (isIdentifierChar(peek(input, end))) end++
    }
    if (stack.canShift(terms.PropertyName) && !stack.canShift(terms.Alias)) {
      return input.acceptToken(terms.PropertyName, end)
    }
    return input.acceptToken(terms.Alias, end)
  }
  if (stack.canShift(terms.PropertyName)) return input.acceptToken(terms.PropertyName, end)
  let word = ''
  for (let offset = 0; offset < end; offset++) word += String.fromCharCode(peek(input, offset))
  if (word === 'end') return
  if (word === 'do') {
    const term = stack.canShift(terms.doCommand)
      ? terms.doCommand
      : stack.canShift(terms.doInner)
        ? terms.doInner
        : terms.doKeyword
    return input.acceptToken(term, end)
  }
  if (
    peek(input, -1) === AMPERSAND &&
    peek(input, end) === SLASH &&
    stack.canShift(terms.VariableName)
  ) {
    return input.acceptToken(terms.VariableName, end)
  }
  if (word === 'not') {
    let offset = end
    while (peek(input, offset) === SPACE || peek(input, offset) === TAB) offset++
    if (offset > end && matchesWord(input, offset, 'in') && stack.canShift(terms.notIn)) {
      return input.acceptToken(terms.notIn, offset + 2)
    }
    return input.acceptToken(terms.notKeyword, end)
  }
  const keyword = keywords.get(word)
  if (keyword !== undefined) return input.acceptToken(keyword, end)
  const blockKeyword = blockKeywords.get(word)
  if (blockKeyword !== undefined && stack.canShift(blockKeyword)) {
    return input.acceptToken(blockKeyword, end)
  }
  if (stack.canShift(terms.FunctionName) && isFunctionHeadEnd(input, end)) {
    return input.acceptToken(terms.FunctionName, end)
  }
  if (
    functionDefinitions.has(word) &&
    peek(input, end) !== PAREN_OPEN &&
    stack.canShift(terms.defKeyword)
  ) {
    return input.acceptToken(terms.defKeyword, end)
  }
  const special = specialNames.get(word)
  if (special !== undefined && stack.canShift(special)) return input.acceptToken(special, end)
  input.acceptToken(terms.VariableName, end)
}, contextual)

function sigilStartLength(input: InputStream): number {
  let end = 1
  const first = peek(input, end)
  if (isLower(first)) end++
  else if (isUpper(first)) {
    while (isUpper(peek(input, end)) || isDigit(peek(input, end))) end++
  } else return 0
  const delimiter = peek(input, end)
  if (!isSigilDelimiter(delimiter)) return 0
  return isTriple(input, end) ? end + 3 : end + 1
}

function prefersPrefix(input: InputStream, length: number): boolean {
  return isSpace(peek(input, -1)) && !isSpace(peek(input, length)) && peek(input, length) >= 0
}

function choose(
  input: InputStream,
  stack: Stack,
  prefix: number,
  binary: number,
  length: number,
): number {
  const prefixOk = stack.canShift(prefix)
  const binaryOk = stack.canShift(binary)
  if (prefixOk && (!binaryOk || prefersPrefix(input, length))) return prefix
  return binary
}

function quoteStartLength(input: InputStream, offset: number): number {
  return isTriple(input, offset) ? 3 : 1
}

export const operatorTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const char = input.next
  const next = peek(input, 1)
  switch (char) {
    case DOUBLE_QUOTE:
      return input.acceptToken(terms.stringStart, quoteStartLength(input, 0))
    case SINGLE_QUOTE:
      return input.acceptToken(terms.charlistStart, quoteStartLength(input, 0))
    case COLON:
      if (next === DOUBLE_QUOTE || next === SINGLE_QUOTE) {
        return input.acceptToken(terms.atomStart, 2)
      }
      return
    case TILDE: {
      const length = sigilStartLength(input)
      if (length === 0) return
      const name = next
      const regex = name === LOWERCASE_R || (name === UPPERCASE_R && !isUpper(peek(input, 2)))
      return input.acceptToken(regex ? terms.regexStart : terms.sigilStart, length)
    }
    case DASH:
      if (next === DASH || next === ANGLE_CLOSE) return
      return input.acceptToken(choose(input, stack, terms.unaryMinus, terms.minus, 1), 1)
    case PLUS:
      if (next === PLUS) return
      return input.acceptToken(choose(input, stack, terms.unaryPlus, terms.plus, 1), 1)
    case BRACKET_OPEN: {
      const indexOk = stack.canShift(terms.indexOpen)
      const listOk = stack.canShift(terms.listOpen)
      const index = indexOk && (!listOk || !isSpace(peek(input, -1)))
      return input.acceptToken(index ? terms.indexOpen : terms.listOpen, 1)
    }
    case PAREN_OPEN: {
      const callOk = stack.canShift(terms.callParen)
      const parenOk = stack.canShift(terms.parenOpen)
      const call = callOk && (!parenOk || !isSpace(peek(input, -1)))
      return input.acceptToken(call ? terms.callParen : terms.parenOpen, 1)
    }
  }
}, contextual)
