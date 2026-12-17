import type { InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  bracketEnd,
  char,
  closerOf,
  closesOnLine,
  identifierEnd,
  isDigit,
  isLineEnd,
  isSpace,
  isWord,
  skipBlanks,
  skipSpaces,
  symbol,
  text,
} from './scan.ts'
import {
  CORNER_CLOSE,
  CORNER_OPEN,
  HYPER_CLOSE,
  HYPER_OPEN,
  LEFT_DOUBLE,
  LEFT_SINGLE,
  LOW_DOUBLE,
  LOW_SINGLE,
  RIGHT_DOUBLE,
  RIGHT_SINGLE,
} from './unicode.ts'

/**
 * The features of a quoting construct, as bit flags.
 */
export const Flag = {
  Quote: 1,
  Backslash: 2,
  Scalar: 4,
  Array: 8,
  Hash: 16,
  Function: 32,
  Closure: 64,
  Middle: 128,
  Nested: 256,
  Interpolate: 126,
} as const

export interface Quote {
  term: number
  end: number
  open: string
  close: string
  count: number
  flags: number
  label: string
}

const simpleQuotes = new Map([
  ["'", { close: "'", flags: Flag.Quote }],
  ['"', { close: '"', flags: Flag.Interpolate }],
  [LEFT_SINGLE, { close: RIGHT_SINGLE, flags: Flag.Quote }],
  [RIGHT_SINGLE, { close: RIGHT_SINGLE + LEFT_SINGLE, flags: Flag.Quote }],
  [LOW_SINGLE, { close: RIGHT_SINGLE + LEFT_SINGLE, flags: Flag.Quote }],
  [LEFT_DOUBLE, { close: RIGHT_DOUBLE, flags: Flag.Interpolate }],
  [RIGHT_DOUBLE, { close: RIGHT_DOUBLE + LEFT_DOUBLE, flags: Flag.Interpolate }],
  [LOW_DOUBLE, { close: RIGHT_DOUBLE + LEFT_DOUBLE, flags: Flag.Interpolate }],
  [CORNER_OPEN, { close: CORNER_CLOSE, flags: 0 }],
])

export function readString(input: InputStream, start: number): Quote | null {
  const open = char(input, start)
  const quote = simpleQuotes.get(open)
  if (!quote) return null
  return { term: terms.stringStart, end: start + 1, open, count: 1, label: '', ...quote }
}

export function readWords(input: InputStream, start: number): Quote | null {
  const open = char(input, start)
  const isDouble = open === '<' && char(input, start + 1) === '<'
  if (open !== '<' && open !== HYPER_OPEN) return null
  const count = isDouble ? 2 : 1
  const close = open === '<' ? '>' : HYPER_CLOSE
  const flags = isDouble || open === HYPER_OPEN ? Flag.Interpolate : Flag.Quote
  return { term: terms.wordsStart, end: start + count, open, close, count, flags, label: '' }
}

const quoteFamilies = new Map<string, number>([
  ['q', Flag.Quote],
  ['qq', Flag.Interpolate],
  ['Q', 0],
])

const patternWords = new Map([
  ['m', terms.regexStart],
  ['ms', terms.regexStart],
  ['rx', terms.regexStart],
  ['s', terms.substitutionStart],
  ['ss', terms.substitutionStart],
  ['S', terms.substitutionStart],
  ['Ss', terms.substitutionStart],
  ['tr', terms.transliterationStart],
  ['TR', terms.transliterationStart],
])

const quoteWord = /^(qq?|Q)([bsahfcwxv]|ww|to)?$/

export function isQuoteWord(word: string): boolean {
  return quoteWord.test(word) || patternWords.has(word)
}

const adverbFlags = new Map<string, number>([
  ['q', Flag.Quote],
  ['single', Flag.Quote],
  ['qq', Flag.Interpolate],
  ['double', Flag.Interpolate],
  ['b', Flag.Backslash],
  ['backslash', Flag.Backslash],
  ['s', Flag.Scalar],
  ['scalar', Flag.Scalar],
  ['a', Flag.Array],
  ['array', Flag.Array],
  ['h', Flag.Hash],
  ['hash', Flag.Hash],
  ['f', Flag.Function],
  ['function', Flag.Function],
  ['c', Flag.Closure],
  ['closure', Flag.Closure],
])

/**
 * Reads an adverb name. An apostrophe after it is a delimiter.
 */
export function adverbName(input: InputStream, start: number): string {
  return text(input, start, identifierEnd(input, start)).split("'", 1)[0]
}

interface Adverbs {
  end: number
  flags: number
  isHeredoc: boolean
  isRaw: boolean
}

function readAdverbs(input: InputStream, start: number, flags: number): Adverbs {
  const result = { end: start, flags, isHeredoc: false, isRaw: false }
  while (true) {
    const colon = skipSpaces(input, result.end)
    if (char(input, colon) !== ':') return result
    const isNegated = char(input, colon + 1) === '!'
    let nameStart = isNegated ? colon + 2 : colon + 1
    while (isDigit(input, nameStart)) nameStart++
    const name = adverbName(input, nameStart)
    if (!name) return result
    const nameEnd = nameStart + name.length
    const flag = adverbFlags.get(name) ?? 0
    result.flags = isNegated ? result.flags & ~flag : result.flags | flag
    if (name === 'to' || name === 'heredoc') result.isHeredoc = true
    if (name === 'P5' || name === 'Perl5') result.isRaw = true
    result.end = nameEnd
    if (char(input, nameEnd) === '(') {
      const end = bracketEnd(input, nameEnd)
      const next = end && char(input, skipBlanks(input, end))
      if (next && !/[\s,;)\]}.=]/.test(next)) result.end = end
    }
  }
}

/**
 * Counts commas up to a limit, and stops at a closing parenthesis or a line end.
 */
function countCommas(input: InputStream, start: number, limit: number): number {
  let count = 0
  for (let i = start; count < limit && !isLineEnd(input, i); i++) {
    const next = char(input, i)
    if (next === ')') break
    if (next === ',') count++
  }
  return count
}

function canDelimit(
  input: InputStream,
  i: number,
  isSpaced: boolean,
  hasAdverbs: boolean,
  commas: number,
): boolean {
  const open = symbol(input, i)
  if (!open || isWord(input, i) || isSpace(input, i) || /[#:;=)\]}>]/.test(open)) return false
  if (closerOf(open)) return open !== '(' || isSpaced || hasAdverbs
  if (hasAdverbs) return true
  if (!isSpaced) {
    if (open === ',') {
      return !isSpace(input, i + 1) && countCommas(input, i + 1, commas) === commas
    }
    return open !== '.' && open !== '-'
  }
  return /["'|!/]/.test(open) && closesOnLine(input, i + 1, open) && char(input, i + 1) !== open
}

/**
 * Reads the start of a word quote, such as `qq:to/END/`, `rx:i/`, or `tr[`.
 */
export function readWordQuote(input: InputStream, start: number, end: number): Quote | null {
  const word = text(input, start, end)
  const patternTerm = patternWords.get(word)
  const family = quoteWord.exec(word)
  if (patternTerm === undefined && !family) return null
  const isTransliteration = patternTerm === terms.transliterationStart
  let initialFlags: number = isTransliteration ? Flag.Backslash : 0
  if (family) {
    initialFlags = (quoteFamilies.get(family[1]) ?? 0) | (adverbFlags.get(family[2]) ?? 0)
  }
  const adverbs = readAdverbs(input, end, initialFlags)
  if (family?.[2] === 'to') adverbs.isHeredoc = true
  const at = skipSpaces(input, adverbs.end)
  const commas = patternTerm === undefined || patternTerm === terms.regexStart ? 1 : 2
  if (!canDelimit(input, at, at > adverbs.end, adverbs.end > end, commas)) return null
  const open = symbol(input, at)
  const pair = closerOf(open)
  const close = pair || open
  let count = 1
  if (pair) while (char(input, at + count) === open) count++
  const quote = { open, close, count, end: at + count * open.length, label: '' }
  const { flags } = adverbs
  if (patternTerm !== undefined) {
    if (patternTerm === terms.regexStart) {
      if (adverbs.isRaw) return { ...quote, term: terms.rawRegexStart, flags: Flag.Backslash }
      return { ...quote, term: patternTerm, flags }
    }
    const middle = pair && !isTransliteration ? 0 : Flag.Middle
    return { ...quote, term: patternTerm, flags: flags | middle }
  }
  if (!adverbs.isHeredoc) return { ...quote, term: terms.stringStart, flags }
  let i = quote.end
  while (!isLineEnd(input, i) && !close.startsWith(char(input, i))) i++
  if (isLineEnd(input, i)) return null
  const label = text(input, quote.end, i)
  return { ...quote, term: terms.HeredocStart, flags, label, end: i + count }
}
