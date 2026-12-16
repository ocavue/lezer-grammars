import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARRIAGE_RETURN,
  COMMA,
  DASH,
  DIGIT_NINE,
  DIGIT_ZERO,
  DOLLAR,
  DOUBLE_QUOTE,
  EQUALS,
  FORM_FEED,
  HASH,
  LOWERCASE_A,
  LOWERCASE_Z,
  NEWLINE,
  PAREN_CLOSE,
  SEMICOLON,
  SINGLE_QUOTE,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
} from './unicode.ts'

const keywords = new Map<string, number>([
  ['location', terms.locationKeyword],
  ['if', terms.ifKeyword],
  ['rewrite', terms.rewriteKeyword],
  ['map', terms.mapKeyword],
  ['geo', terms.mapKeyword],
  ['types', terms.mapKeyword],
  ['split_clients', terms.mapKeyword],
  ['charset_map', terms.mapKeyword],
])

const regexOperators = new Set(['~', '~*', '!~', '!~*'])

const operators = new Set(['=', '!=', '^~', '-f', '!-f', '-d', '!-d', '-e', '!-e', '-x', '!-x'])

const numberPattern = /^\d+(?:\.\d+)?(?:ms|[kmgshdwyKMG])?$/

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(ch: number): boolean {
  return ch === SPACE || ch === TAB || ch === NEWLINE || ch === CARRIAGE_RETURN || ch === FORM_FEED
}

function isIdentifier(ch: number): boolean {
  return (
    (ch >= LOWERCASE_A && ch <= LOWERCASE_Z) ||
    (ch >= UPPERCASE_A && ch <= UPPERCASE_Z) ||
    (ch >= DIGIT_ZERO && ch <= DIGIT_NINE) ||
    ch === UNDERSCORE
  )
}

function isWordEnd(ch: number): boolean {
  return ch < 0 || isSpace(ch) || ch === SEMICOLON || ch === BRACE_OPEN || ch === BRACE_CLOSE
}

function isConditionEnd(input: InputStream, offset: number): boolean {
  if (peek(input, offset) !== PAREN_CLOSE) return false
  let i = offset + 1
  while (isSpace(peek(input, i))) i++
  return peek(input, i) === BRACE_OPEN
}

function startsVariable(input: InputStream, offset: number): boolean {
  const next = peek(input, offset + 1)
  return peek(input, offset) === DOLLAR && (isIdentifier(next) || next === BRACE_OPEN)
}

function quantifierEnd(input: InputStream, start: number): number {
  let i = start + 1
  while (isDigit(peek(input, i)) || peek(input, i) === COMMA) i++
  return i > start + 1 && peek(input, i) === BRACE_CLOSE ? i + 1 : 0
}

function isDigit(ch: number): boolean {
  return ch >= DIGIT_ZERO && ch <= DIGIT_NINE
}

function readWord(input: InputStream, stopAtVariable: boolean, inCondition: boolean): number {
  let i = 0
  while (true) {
    const ch = peek(input, i)
    if (!stopAtVariable && ch === BRACE_OPEN) {
      const end = quantifierEnd(input, i)
      if (end > 0) {
        i = end
        continue
      }
    }
    if (isWordEnd(ch)) return i
    if (inCondition && isConditionEnd(input, i)) return i
    if (stopAtVariable && startsVariable(input, i)) return i
    i += ch === BACKSLASH && peek(input, i + 1) >= 0 ? 2 : 1
  }
}

function readText(input: InputStream, length: number): string {
  let text = ''
  for (let i = 0; i < length; i++) text += String.fromCharCode(peek(input, i))
  return text
}

function startsToken(ch: number): boolean {
  return ch !== DOUBLE_QUOTE && ch !== SINGLE_QUOTE && ch !== HASH && !isWordEnd(ch)
}

function readName(input: InputStream): string {
  const quote = input.next
  if (quote !== DOUBLE_QUOTE && quote !== SINGLE_QUOTE) {
    return readText(input, readWord(input, false, false))
  }
  let i = 1
  while (peek(input, i) >= 0 && peek(input, i) !== quote) i += peek(input, i) === BACKSLASH ? 2 : 1
  return peek(input, i) === quote ? readText(input, i + 1) : ''
}

export const nameTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (input.next === HASH || isWordEnd(input.next) || !stack.canShift(terms.DirectiveName)) return
  const name = readName(input)
  if (name.length === 0) return
  const length = name.length
  const text = name.startsWith('"') || name.startsWith("'") ? name.slice(1, -1) : name
  const keyword =
    keywords.get(text) ?? (text.endsWith('_by_lua_block') ? terms.luaKeyword : terms.DirectiveName)
  input.acceptToken(keyword, length)
})

export const wordTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (!startsToken(input.next)) return
  const inCondition =
    stack.canShift(terms.conditionWord) || stack.canShift(terms.conditionRegexWord)
  if (!inCondition && !stack.canShift(terms.Word) && !stack.canShift(terms.Regex)) return
  const rawLength = readWord(input, false, inCondition)
  if (rawLength === 0) return
  if (stack.canShift(terms.conditionRegexWord)) {
    input.acceptToken(terms.conditionRegexWord, rawLength)
    return
  }
  const text = readText(input, rawLength)
  if (regexOperators.has(text) && stack.canShift(terms.RegexOperator)) {
    input.acceptToken(terms.RegexOperator, rawLength)
    return
  }
  if (operators.has(text) && stack.canShift(terms.Operator)) {
    input.acceptToken(terms.Operator, rawLength)
    return
  }
  if (
    stack.canShift(terms.Regex) &&
    (!stack.canShift(terms.Word) || (input.next === TILDE && !regexOperators.has(text)))
  ) {
    input.acceptToken(terms.Regex, rawLength)
    return
  }
  const length = readWord(input, true, inCondition)
  if (length === 0) return
  if (inCondition) {
    input.acceptToken(terms.conditionWord, length)
    return
  }
  if (length === rawLength && numberPattern.test(text)) {
    input.acceptToken(terms.Number, length)
    return
  }
  if (length === rawLength && (text === 'on' || text === 'off')) {
    input.acceptToken(terms.Boolean, length)
    return
  }
  input.acceptToken(terms.Word, length)
})

export const semicolonTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (input.next === BRACE_CLOSE && stack.canShift(terms.missingSemicolon)) {
    input.acceptToken(terms.missingSemicolon)
  }
})

function skipQuoted(input: InputStream, start: number, quote: number): number {
  let i = start + 1
  while (true) {
    const ch = peek(input, i)
    if (ch < 0 || ch === quote || ch === NEWLINE) return ch === quote ? i + 1 : i
    i += ch === BACKSLASH ? 2 : 1
  }
}

function longBracketLevel(input: InputStream, start: number): number {
  if (peek(input, start) !== BRACKET_OPEN) return -1
  let i = start + 1
  while (peek(input, i) === EQUALS) i++
  return peek(input, i) === BRACKET_OPEN ? i - start - 1 : -1
}

function skipLongBracket(input: InputStream, start: number, level: number): number {
  let i = start + level + 2
  while (true) {
    const ch = peek(input, i)
    if (ch < 0) return i
    if (ch === BRACKET_CLOSE) {
      let j = i + 1
      while (peek(input, j) === EQUALS) j++
      if (j - i - 1 === level && peek(input, j) === BRACKET_CLOSE) return j + 1
    }
    i++
  }
}

function skipLine(input: InputStream, start: number): number {
  let i = start
  while (peek(input, i) >= 0 && peek(input, i) !== NEWLINE) i++
  return i
}

export const luaTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (!stack.canShift(terms.LuaCode)) return
  let depth = 0
  let i = 0
  while (true) {
    const ch = peek(input, i)
    if (ch < 0) break
    if (ch === BRACE_CLOSE) {
      if (depth === 0) break
      depth--
      i++
    } else if (ch === BRACE_OPEN) {
      depth++
      i++
    } else if (ch === DOUBLE_QUOTE || ch === SINGLE_QUOTE) {
      i = skipQuoted(input, i, ch)
    } else if (ch === DASH && peek(input, i + 1) === DASH) {
      const level = longBracketLevel(input, i + 2)
      i = level >= 0 ? skipLongBracket(input, i + 2, level) : skipLine(input, i)
    } else if (ch === BRACKET_OPEN && longBracketLevel(input, i) >= 0) {
      i = skipLongBracket(input, i, longBracketLevel(input, i))
    } else {
      i++
    }
  }
  if (i > 0) input.acceptToken(terms.LuaCode, i)
})
