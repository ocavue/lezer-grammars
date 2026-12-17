import type { InputStream } from '@lezer/lr'

import {
  FIRST_NON_ASCII,
  COLON,
  EOF,
  LF,
  HYPER_CLOSE,
  HYPER_OPEN,
  INFINITY,
  MINUS,
} from './unicode.ts'

const wordCharacter = /[\p{L}\p{M}\p{Nd}_]/u
const startCharacter = /[\p{L}_]/u
const numeral = /[\p{Nl}\p{No}]/u
const superscript = /[\u{B2}\u{B3}\u{B9}\u{2070}\u{2074}-\u{2079}]/u

const asciiClosers = new Map([
  ['(', ')'],
  ['[', ']'],
  ['{', '}'],
  ['<', '>'],
  [HYPER_OPEN, HYPER_CLOSE],
])

/**
 * The closing delimiter of an opening bracket or quote, or an empty string.
 */
export function closerOf(open: string): string {
  if (open < FIRST_NON_ASCII || open === HYPER_OPEN) return asciiClosers.get(open) ?? ''
  if (!/^[\p{Ps}\p{Pi}]$/u.test(open)) return ''
  const next = String.fromCharCode(open.charCodeAt(0) + 1)
  return /[\p{Pe}\p{Pf}]/u.test(next) ? next : ''
}

export function char(input: InputStream, i: number): string {
  const code = input.peek(i)
  return code === EOF ? '' : String.fromCharCode(code)
}

/**
 * Reads a whole code point.
 */
export function symbol(input: InputStream, i: number): string {
  const code = input.peek(i)
  if (code >= 0xd8_00 && code < 0xdc_00) return char(input, i) + char(input, i + 1)
  return code === EOF ? '' : String.fromCharCode(code)
}

export function text(input: InputStream, from: number, to: number): string {
  let result = ''
  for (let i = from; i < to; i++) result += char(input, i)
  return result
}

function isSpaceCode(code: number): boolean {
  if (code <= 32) return code === 32 || (code >= 9 && code <= 13)
  if (code < 128) return false
  return /[\s\u{85}]/u.test(String.fromCharCode(code))
}

export function isSpace(input: InputStream, i: number): boolean {
  return isSpaceCode(input.peek(i))
}

export function isLineEnd(input: InputStream, i: number): boolean {
  const code = input.peek(i)
  return code === EOF || code === LF
}

export function isBlank(input: InputStream, i: number): boolean {
  return input.peek(i) !== LF && isSpace(input, i)
}

export function skipSpaces(input: InputStream, i: number): number {
  while (isSpace(input, i)) i++
  return i
}

export function skipBlanks(input: InputStream, i: number): number {
  while (isBlank(input, i)) i++
  return i
}

export function lineEnd(input: InputStream, i: number): number {
  while (!isLineEnd(input, i)) i++
  return i
}

export function isDigit(input: InputStream, i: number): boolean {
  const code = input.peek(i)
  if (code < 128) return code >= 48 && code <= 57
  return /\p{Nd}/u.test(symbol(input, i))
}

/**
 * The length of the word character at an offset, or 0.
 */
function wordLength(input: InputStream, i: number): number {
  const code = input.peek(i)
  if (code < 128) {
    const isWord =
      (code >= 97 && code <= 122) ||
      (code >= 65 && code <= 90) ||
      (code >= 48 && code <= 57) ||
      code === 95
    return isWord ? 1 : 0
  }
  const value = symbol(input, i)
  return wordCharacter.test(value) ? value.length : 0
}

export function isWord(input: InputStream, i: number): boolean {
  return wordLength(input, i) > 0
}

export function startsWord(input: InputStream, i: number): boolean {
  const code = input.peek(i)
  if (code < 128) {
    return (code >= 97 && code <= 122) || (code >= 65 && code <= 90) || code === 95
  }
  return startCharacter.test(symbol(input, i))
}

/**
 * The end of an identifier, such as `foo-bar` or `isn't`, or the start offset.
 */
export function identifierEnd(input: InputStream, start: number): number {
  if (!startsWord(input, start)) return start
  let i = start
  while (true) {
    const length = wordLength(input, i)
    if (length > 0) i += length
    else if (/[-']/.test(char(input, i)) && startsWord(input, i + 1)) i++
    else return i
  }
}

function isDoubleColon(input: InputStream, i: number): boolean {
  return input.peek(i) === COLON && input.peek(i + 1) === COLON && char(input, i + 2) !== '='
}

/**
 * The end of a name with optional packages, such as `Foo::Bar` or `::T`.
 */
export function nameEnd(input: InputStream, start: number): number {
  let i = identifierEnd(input, start)
  while (isDoubleColon(input, i)) i = identifierEnd(input, i + 2)
  return i
}

/**
 * The end of a balanced bracket on the current line, or 0.
 */
export function bracketEnd(input: InputStream, start: number): number {
  const open = char(input, start)
  const close = closerOf(open)
  if (!close) return 0
  let depth = 0
  for (let i = start; !isLineEnd(input, i); i++) {
    const next = char(input, i)
    if (next === '\\') i++
    else if (next === open) depth++
    else if (next === close && --depth === 0) return i + 1
  }
  return 0
}

const categories =
  /^(?:infix|prefix|postfix|circumfix|postcircumfix|term|trait_mod|statement_prefix|statement_control|statement_mod_cond|statement_mod_loop|scope_declarator|routine_declarator|package_declarator|multi_declarator|type_declarator|regex_declarator|quote|quote_mod|special_variable|sigil|twigil|metachar|metaop|backslash|quantifier|assertion|backmod|mod_internal|dotty|value|version|number|blockoid|stdstopper)$/

/**
 * The end of an extended name, such as `infix:<+>` or `value:sym<null>`.
 */
export function extendedEnd(input: InputStream, start: number, isDefinition: boolean): number {
  const end = nameEnd(input, start)
  if (input.peek(end) !== COLON || end === start) return end
  let i = end + 1
  if (text(input, i, i + 3) === 'sym') i += 3
  else if (!isDefinition && !categories.test(text(input, start, end))) return end
  const open = char(input, i)
  if (open !== '<' && open !== HYPER_OPEN && open !== '[') return end
  if (open === '<') {
    let close = i + 1
    if (char(input, close) === '<' && /[^\s>]/.test(char(input, close + 1))) {
      while (!isLineEnd(input, close) && text(input, close, close + 2) !== '>>') close++
      return isLineEnd(input, close) ? end : close + 2
    }
    while (!isLineEnd(input, close) && char(input, close) !== '>') {
      close += char(input, close) === '\\' ? 2 : 1
    }
    if (isLineEnd(input, close)) return end
    while (char(input, close + 1) === '>') close++
    return close + 1
  }
  return bracketEnd(input, i) || end
}

function digitsEnd(input: InputStream, start: number, digits: RegExp): number {
  let i = start
  while (digits.test(char(input, i)) || (char(input, i) === '_' && i > start)) i++
  while (char(input, i - 1) === '_') i--
  return i
}

const radixes = new Map([
  ['x', /[\da-f]/i],
  ['o', /[0-7]/],
  ['b', /[01]/],
  ['d', /\d/],
])

/**
 * The end of a number literal, or the start offset.
 */
const decimal = /\p{Nd}/u

function exponentEnd(input: InputStream, start: number, marker: RegExp): number {
  if (!marker.test(char(input, start))) return start
  const sign = char(input, start + 1)
  const digits = sign === '-' || sign === '+' || sign === MINUS ? start + 2 : start + 1
  const end = digitsEnd(input, digits, decimal)
  return end > digits ? end : start
}

export function numberEnd(input: InputStream, start: number): number {
  const first = symbol(input, start)
  if (first === INFINITY) return start + 1
  if (first >= FIRST_NON_ASCII && numeral.test(first) && !superscript.test(first)) {
    return start + first.length
  }
  const radix = first === '0' && radixes.get(char(input, start + 1))
  if (radix) {
    const end = digitsEnd(input, start + 2, radix)
    if (end > start + 2) return exponentEnd(input, end, /p/i)
  }
  let i = digitsEnd(input, start, decimal)
  if (char(input, i) === '.' && isDigit(input, i + 1)) i = digitsEnd(input, i + 1, decimal)
  if (i === start) return start
  i = exponentEnd(input, i, /e/i)
  return char(input, i) === 'i' && !isWord(input, i + 1) ? i + 1 : i
}

export function superscriptEnd(input: InputStream, start: number): number {
  let i = /[\u{207A}\u{207B}\u{AF}]/u.test(char(input, start)) ? start + 1 : start
  const digits = i
  while (superscript.test(char(input, i))) i++
  return i > digits ? i : start
}

export function closesOnLine(input: InputStream, start: number, close: string, stop = ''): boolean {
  for (let i = start; !isLineEnd(input, i); i++) {
    const next = char(input, i)
    if (next === close) return true
    if (next === '\\') i++
    else if (next === stop) return false
  }
  return false
}
