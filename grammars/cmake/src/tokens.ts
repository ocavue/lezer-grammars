import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  BYTE_ORDER_MARK,
  CARRIAGE_RETURN,
  COLON,
  DOLLAR,
  EQUALS,
  GREATER_THAN,
  HASH,
  LESS_THAN,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  QUOTE,
  SPACE,
  TAB,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(char: number): boolean {
  return (
    char === SPACE ||
    char === TAB ||
    char === NEWLINE ||
    char === CARRIAGE_RETURN ||
    char === BYTE_ORDER_MARK
  )
}

function isNameChar(char: number): boolean {
  return (
    (char >= 48 && char <= 57) ||
    (char >= 65 && char <= 90) ||
    (char >= 97 && char <= 122) ||
    char === 95 ||
    char === 47 ||
    char === 46 ||
    char === 43 ||
    char === 45
  )
}

function matchesWord(input: InputStream, offset: number, word: string): boolean {
  for (let i = 0; i < word.length; i++) {
    if (peek(input, offset + i) !== word.charCodeAt(i)) return false
  }
  return true
}

function referenceLength(input: InputStream, offset: number): number {
  if (peek(input, offset) !== DOLLAR) return 0
  const next = peek(input, offset + 1)
  if (next === BRACE_OPEN || next === LESS_THAN) return 2
  if (matchesWord(input, offset + 1, 'ENV{')) return 5
  if (matchesWord(input, offset + 1, 'CACHE{')) return 7
  return 0
}

function bracketLevel(input: InputStream, offset: number): number {
  if (peek(input, offset) !== BRACKET_OPEN) return -1
  let level = 0
  while (peek(input, offset + 1 + level) === EQUALS) level++
  return peek(input, offset + 1 + level) === BRACKET_OPEN ? level : -1
}

function readBracket(input: InputStream, level: number): void {
  input.advance(level + 2)
  while (true) {
    const next = peek(input, 0)
    if (next < 0) return
    input.advance()
    if (next !== BRACKET_CLOSE) continue
    let count = 0
    while (peek(input, count) === EQUALS) count++
    if (count === level && peek(input, count) === BRACKET_CLOSE) {
      input.advance(level + 1)
      return
    }
  }
}

const argumentKeywords = new Set(
  [
    'AND OR NOT COMMAND POLICY TARGET TEST EXISTS DEFINED IN_LIST MATCHES',
    'IS_NEWER_THAN IS_DIRECTORY IS_SYMLINK IS_ABSOLUTE IS_READABLE IS_WRITABLE IS_EXECUTABLE',
    'LESS GREATER EQUAL LESS_EQUAL GREATER_EQUAL',
    'STRLESS STRGREATER STREQUAL STRLESS_EQUAL STRGREATER_EQUAL',
    'VERSION_LESS VERSION_GREATER VERSION_EQUAL VERSION_LESS_EQUAL VERSION_GREATER_EQUAL PATH_EQUAL',
    'PUBLIC PRIVATE INTERFACE',
    'REQUIRED COMPONENTS OPTIONAL_COMPONENTS CONFIG MODULE QUIET NO_MODULE EXACT',
    'STATIC SHARED OBJECT IMPORTED ALIAS GLOBAL',
    'IN LISTS ITEMS RANGE ZIP_LISTS',
    'ENV CACHE PARENT_SCOPE FORCE INTERNAL BOOL STRING PATH FILEPATH',
    'NAMES HINTS PATHS PATH_SUFFIXES DOC NO_DEFAULT_PATH',
    'TARGETS FILES DIRECTORY DESTINATION EXPORT NAMESPACE COMPONENT',
    'VERSION LANGUAGES STATUS WARNING FATAL_ERROR SEND_ERROR AUTHOR_WARNING DEPRECATION',
    'APPEND DEPENDS PROPERTIES PROPERTY OUTPUT COMMENT WORKING_DIRECTORY SOURCES',
    'GLOB GLOB_RECURSE REGEX REPLACE',
  ]
    .join(' ')
    .split(' '),
)

const booleans = new Set(['ON', 'OFF', 'TRUE', 'FALSE', 'YES', 'NO'])

function isBoolean(word: string): boolean {
  return booleans.has(word) || ['on', 'off', 'true', 'false'].includes(word.toLowerCase())
}

function readEscape(input: InputStream): void {
  input.advance(peek(input, 1) < 0 ? 1 : 2)
}

function readUnquoted(input: InputStream): void {
  if (bracketLevel(input, 0) >= 0) return
  const start = peek(input, -1)
  let word = ''
  while (true) {
    const next = peek(input, 0)
    if (
      next < 0 ||
      isSpace(next) ||
      next === PAREN_OPEN ||
      next === PAREN_CLOSE ||
      next === HASH ||
      next === QUOTE ||
      next === BACKSLASH ||
      referenceLength(input, 0) > 0
    ) {
      break
    }
    if (word.length < 32) word += String.fromCharCode(next)
    input.advance()
  }
  if (word.length === 0) return
  const end = peek(input, 0)
  const atStart = start < 0 || isSpace(start) || start === PAREN_OPEN
  const isWhole = atStart && (end < 0 || isSpace(end) || end === PAREN_CLOSE || end === HASH)
  const isScope = atStart && end === BRACE_OPEN && (word === 'ENV' || word === 'CACHE')
  if ((isWhole || isScope) && argumentKeywords.has(word)) input.acceptToken(terms.ArgumentKeyword)
  else if (isWhole && isBoolean(word)) input.acceptToken(terms.Boolean)
  else input.acceptToken(terms.unquotedText)
}

function readQuoted(input: InputStream): void {
  let length = 0
  while (true) {
    const next = peek(input, 0)
    if (next < 0 || next === QUOTE || next === BACKSLASH || referenceLength(input, 0) > 0) break
    input.advance()
    length++
    if (next === NEWLINE) break
  }
  if (length > 0) input.acceptToken(terms.quotedText)
}

function isGeneratorNameChar(char: number): boolean {
  return (
    (char >= 48 && char <= 57) ||
    (char >= 65 && char <= 90) ||
    (char >= 97 && char <= 122) ||
    char === 95 ||
    char === 45
  )
}

function readGeneratorName(input: InputStream): boolean {
  if (peek(input, -1) !== LESS_THAN || peek(input, -2) !== DOLLAR) return false
  let length = 0
  while (isGeneratorNameChar(peek(input, length))) length++
  const end = peek(input, length)
  if (length === 0 || (end !== COLON && end !== GREATER_THAN)) return false
  input.acceptToken(terms.GeneratorName, length)
  return true
}

function readStringGenex(input: InputStream): void {
  let length = 0
  while (true) {
    const next = peek(input, 0)
    if (
      next < 0 ||
      next === GREATER_THAN ||
      next === QUOTE ||
      next === BACKSLASH ||
      referenceLength(input, 0) > 0
    ) {
      break
    }
    input.advance()
    length++
    if (next === NEWLINE) break
  }
  if (length > 0) input.acceptToken(terms.stringGenexText)
}

function readGenex(input: InputStream): void {
  let length = 0
  while (true) {
    const next = peek(input, 0)
    if (
      next < 0 ||
      next === GREATER_THAN ||
      next === QUOTE ||
      next === BACKSLASH ||
      next === NEWLINE ||
      next === CARRIAGE_RETURN ||
      next === PAREN_OPEN ||
      next === PAREN_CLOSE ||
      referenceLength(input, 0) > 0
    ) {
      break
    }
    input.advance()
    length++
  }
  if (length > 0) input.acceptToken(terms.genexText)
}

function readName(input: InputStream): void {
  let length = 0
  while (isNameChar(peek(input, length))) length++
  if (length > 0) input.acceptToken(terms.VariableName, length)
}

export const text: ExternalTokenizer = new ExternalTokenizer(
  (input, stack: Stack) => {
    if (peek(input, 0) === BACKSLASH) {
      if (stack.canShift(terms.Escape)) {
        readEscape(input)
        input.acceptToken(terms.Escape)
      }
      return
    }
    const next = peek(input, 0)
    if (
      (stack.canShift(terms.genexText)
        ? next === PAREN_CLOSE || next === NEWLINE || next === CARRIAGE_RETURN
        : next === QUOTE) &&
      stack.canShift(terms.genexCut)
    ) {
      input.acceptToken(terms.genexCut)
      return
    }
    if (stack.canShift(terms.GeneratorName) && readGeneratorName(input)) return
    if (stack.canShift(terms.genexText)) readGenex(input)
    else if (stack.canShift(terms.stringGenexText)) readStringGenex(input)
    else if (stack.canShift(terms.VariableName)) readName(input)
    else if (stack.canShift(terms.unquotedText)) readUnquoted(input)
    else if (stack.canShift(terms.quotedText)) readQuoted(input)
  },
  { contextual: true },
)

export const brackets: ExternalTokenizer = new ExternalTokenizer(
  (input, stack: Stack) => {
    const level = bracketLevel(input, 0)
    if (level < 0 || !stack.canShift(terms.BracketArgument)) return
    readBracket(input, level)
    input.acceptToken(terms.BracketArgument)
  },
  { contextual: true },
)

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (peek(input, 0) !== HASH) return
  input.advance()
  const level = bracketLevel(input, 0)
  if (level >= 0) {
    readBracket(input, level)
    input.acceptToken(terms.BlockComment)
    return
  }
  while (true) {
    const next = peek(input, 0)
    if (next < 0 || next === NEWLINE || next === CARRIAGE_RETURN) break
    input.advance()
  }
  input.acceptToken(terms.LineComment)
})

const commandKeywords = new Map<string, number>([
  ['if', terms.ifKeyword],
  ['elseif', terms.elseifKeyword],
  ['else', terms.elseKeyword],
  ['endif', terms.endifKeyword],
  ['foreach', terms.foreachKeyword],
  ['endforeach', terms.endforeachKeyword],
  ['while', terms.whileKeyword],
  ['endwhile', terms.endwhileKeyword],
  ['break', terms.breakKeyword],
  ['continue', terms.continueKeyword],
  ['return', terms.returnKeyword],
  ['function', terms.functionKeyword],
  ['endfunction', terms.endfunctionKeyword],
  ['macro', terms.macroKeyword],
  ['endmacro', terms.endmacroKeyword],
  ['block', terms.blockKeyword],
  ['endblock', terms.endblockKeyword],
])

export function commandKeyword(value: unknown, _stack: unknown): number {
  return commandKeywords.get(String(value).toLowerCase()) ?? -1
}
