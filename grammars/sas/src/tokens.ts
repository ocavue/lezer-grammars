import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  SEMICOLON,
  STAR,
  SLASH,
  SINGLE,
  DOUBLE,
  DOT,
  EQUAL,
  PLUS,
  PERCENT,
  OPEN,
  CLOSE,
  LF,
  CR,
} from './unicode.ts'

const keywords = new Set(
  `and array as attrib by call cards case class create delete descending do drop else end eq file format from ge goto group gt having if in infile informat input into keep label le length libname like link lt merge ne noprint not null ods options or order otherwise out output put rename retain return select set stop table tables then title to until update var when where while with`.split(
    ' ',
  ),
)

export function specialize(value: unknown, _stack: unknown): number {
  return keywords.has(String(value).toLowerCase()) ? terms.Keyword : -1
}

const directives = new Set(
  '%do %else %end %global %goto %if %include %let %local %put %return %then %to %until %while %by %syscall %window %display'.split(
    ' ',
  ),
)
export function macro(value: unknown, _stack: unknown): number {
  const name = String(value).toLowerCase()
  if (name === '%str' || name === '%nrstr') return terms.QuoteFunction
  if (name === '%macro') return terms.MacroKeyword
  if (name === '%mend') return terms.MendKeyword
  return directives.has(name) ? terms.MacroDirective : -1
}

function char(input: InputStream, offset = 0): string {
  return String.fromCharCode(input.peek(offset))
}

export const missing: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (
    input.next === DOT &&
    /[a-z_]/i.test(char(input, 1)) &&
    !/\w/.test(char(input, -1)) &&
    !/\w/.test(char(input, 2))
  )
    input.acceptToken(terms.Missing, 2)
})

function nextCode(input: InputStream): number {
  let offset = 0
  while (true) {
    while (/\s/.test(char(input, offset))) offset++
    const c = input.peek(offset)
    if (c !== SLASH || input.peek(offset + 1) !== STAR) return c
    offset += 2
    while (input.peek(offset) !== STAR || input.peek(offset + 1) !== SLASH) {
      if (input.peek(offset) < 0) return -1
      offset++
    }
    offset += 2
  }
}

const starts = new Map([
  ['data', terms.DataKeyword],
  ['proc', terms.ProcKeyword],
  ['run', terms.RunKeyword],
  ['quit', terms.QuitKeyword],
  ['cards', terms.LinesKeyword],
  ['lines', terms.LinesKeyword],
  ['datalines', terms.LinesKeyword],
  ['cards4', terms.Lines4Keyword],
  ['lines4', terms.Lines4Keyword],
  ['datalines4', terms.Lines4Keyword],
])
export const heads: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === STAR && stack.canShift(terms.Comment)) {
      let quote = 0
      input.advance()
      while (input.next >= 0) {
        const c = input.peek(0)
        input.advance()
        if (quote === c) quote = 0
        else if (!quote) {
          if (c === SINGLE || c === DOUBLE) quote = c
          else if (c === SEMICOLON) break
        }
      }
      input.acceptToken(terms.Comment)
      return
    }
    if (!/[cdlpqr]/i.test(char(input))) return
    let name = ''
    while (name.length <= 10 && /\w/.test(char(input))) {
      name += char(input)
      input.advance()
    }
    const term = starts.get(name.toLowerCase())
    if (term === undefined || !stack.canShift(term)) return
    const next = nextCode(input)
    if (next === EQUAL || next === PLUS) return
    if ((term === terms.LinesKeyword || term === terms.Lines4Keyword) && next !== SEMICOLON) return
    input.acceptToken(term)
  },
  { contextual: true },
)

export const dataText: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    const start = input.pos
    while (input.next >= 0 && input.next !== SEMICOLON) input.advance()
    if (input.pos > start) input.acceptToken(terms.DataText)
  },
  { contextual: true },
)

export const dataText4: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    const start = input.pos
    while (input.next >= 0) {
      if (
        input.next === SEMICOLON &&
        (input.peek(-1) === LF || input.peek(-1) === CR) &&
        input.peek(1) === SEMICOLON &&
        input.peek(2) === SEMICOLON &&
        input.peek(3) === SEMICOLON
      )
        break
      input.advance()
    }
    if (input.pos > start) input.acceptToken(terms.DataText4)
  },
  { contextual: true },
)

export const quotedText: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  while (input.next >= 0) {
    const c = input.next
    if (c === PERCENT && [PERCENT, SINGLE, DOUBLE, OPEN, CLOSE].includes(input.peek(1))) {
      input.advance(2)
      continue
    }
    if (
      c === SINGLE ||
      c === DOUBLE ||
      c === OPEN ||
      c === CLOSE ||
      (c === SLASH && input.peek(1) === STAR)
    )
      break
    input.advance()
  }
  if (input.pos > start) input.acceptToken(terms.QuotedText)
})
