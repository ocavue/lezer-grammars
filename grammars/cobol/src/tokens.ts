import { ContextTracker, ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  LF,
  CR,
  SPACE,
  COMMA,
  DOUBLE_QUOTE,
  SINGLE_QUOTE,
  STAR,
  DASH,
  DOT,
  SLASH,
  GREATER,
} from './unicode.ts'

const keywords = new Map<string, number>()
function register(term: number, words: string) {
  for (const word of words.split(/\s+/)) keywords.set(word, term)
}

register(
  terms.Keyword,
  `ADDRESS AFTER ALL ALSO AND ANY AS ASCENDING ASSIGN AT BEFORE BINARY BLANK
BY CHARACTER CHARACTERS CLASS COMP COMP-1 COMP-2 COMP-3 COMP-4 COMP-5 COMPUTATIONAL
CORRESPONDING DECIMAL-POINT DELIMITED DEPENDING DESCENDING DOWN DUPLICATES DYNAMIC
END END-ADD END-CALL END-COMPUTE END-DELETE END-DIVIDE END-MULTIPLY END-RETURN
END-REWRITE END-SEARCH END-START END-STRING END-SUBTRACT END-UNSTRING END-WRITE
EQUAL ERROR EXCEPTION EXTEND EXTERNAL FD FILE-CONTROL FILLER FOR FROM FUNCTION
GIVING GLOBAL GREATER IN INDEX INDEXED INPUT INTO INVALID KEY LEADING LENGTH LESS
LINE NO NOT OCCURS OF OFF ON OR ORGANIZATION OTHER OUTPUT OVERFLOW PACKED-DECIMAL
POINTER PROGRAM RECORD RECORDS REDEFINES REFERENCE RELATIVE REMAINDER
RENAMES REPLACING RETURNING ROUNDED RUN SD SELECT SENTENCE SEQUENTIAL SIGN SIZE STATUS
THAN THEN THROUGH THRU TIMES TO TRAILING UNTIL UP UPON USAGE USING VALUE VALUES VARYING
WITH WITHOUT ADVANCING TEST PROCEDURES DECLARATIVES`,
)
register(
  terms.Constant,
  'TRUE FALSE ZERO ZEROS ZEROES SPACE SPACES QUOTE QUOTES LOW-VALUE LOW-VALUES HIGH-VALUE HIGH-VALUES NULL NULLS',
)
register(
  terms.verb,
  `ACCEPT ADD ALTER CALL CANCEL CLOSE COMPUTE CONTINUE COPY DELETE DISPLAY DIVIDE
EXIT GO GOBACK INITIALIZE INSPECT MERGE MOVE MULTIPLY OPEN RELEASE REPLACE RETURN
REWRITE SEARCH SET SORT START STOP STRING SUBTRACT UNSTRING WRITE`,
)
register(terms.divisionName, 'ID IDENTIFICATION ENVIRONMENT DATA PROCEDURE')
register(terms.commentHeading, 'AUTHOR INSTALLATION DATE-WRITTEN DATE-COMPILED SECURITY')
register(terms.programId, 'PROGRAM-ID')
register(terms.divisionKeyword, 'DIVISION')
register(terms.sectionKeyword, 'SECTION')
register(terms.pic, 'PIC PICTURE')
register(terms.isKeyword, 'IS')
register(terms.nextKeyword, 'NEXT')
register(terms.readStart, 'READ')
register(terms.readEnd, 'END-READ')
register(terms.ifStart, 'IF')
register(terms.ifEnd, 'END-IF')
register(terms.elseStart, 'ELSE')
register(terms.performStart, 'PERFORM')
register(terms.performEnd, 'END-PERFORM')
register(terms.evaluateStart, 'EVALUATE')
register(terms.whenStart, 'WHEN')
register(terms.evaluateEnd, 'END-EVALUATE')

export function specialize(value: unknown, stack: unknown): number {
  const name = String(value).toUpperCase()
  if (name === 'SENTENCE' && (stack as Stack).canShift(terms.sentenceKeyword))
    return terms.sentenceKeyword
  if (name === 'END' && (stack as Stack).canShift(terms.endWord)) return terms.endWord
  if (name === 'AT' && (stack as Stack).canShift(terms.atEnd)) return terms.atEnd
  if (name === 'NOT' && (stack as Stack).canShift(terms.notEnd)) return terms.notEnd
  const term = keywords.get(name)
  return term !== undefined && (stack as Stack).canShift(term) ? term : -1
}

function eol(c: number) {
  return c < 0 || c === LF || c === CR
}

function chars(input: InputStream, start: number, length: number) {
  let result = ''
  for (let i = start; i < start + length && !eol(input.peek(i)); i++)
    result += String.fromCharCode(input.peek(i))
  return result
}

type Format = 'auto' | 'free' | 'fixed'

interface Source {
  mode: Format
  nextMode: Format
  quote: number
  column: number
  fixed: boolean
}

function format(input: InputStream, offset: number, length: number, current: Format) {
  const mode = /^>>\s*source\s+(?:format\s+)?(?:is\s+)?(free|fixed)\b/i.exec(
    chars(input, offset, Math.min(length, 64)),
  )
  if (!mode) return current
  return mode[1]?.toUpperCase() === 'FREE' ? 'free' : 'fixed'
}

function advance(
  source: Source,
  input: InputStream,
  from: number,
  to: number,
  directiveFrom?: number,
): Source {
  let { column, fixed, quote, mode, nextMode } = source
  for (let i = from; i < to; i++) {
    const c = input.peek(i)
    if (eol(c)) {
      if (column > 0 && column < 72) quote = 0
      mode = nextMode
      column = 0
      fixed = true
    } else {
      if (column < 6 && c !== SPACE && !/\d/.test(String.fromCharCode(c))) fixed = false
      if (column === 6 && !/[ */D-]/i.test(String.fromCharCode(c))) fixed = false
      if (column === 6 && c !== DASH) quote = 0
      if (column >= 7 && column < 72 && c !== SPACE) quote = 0
      if (column === 71 && fixed && (c === SINGLE_QUOTE || c === DOUBLE_QUOTE)) quote = c
      column = Math.min(81, column + 1)
    }
  }
  if (directiveFrom !== undefined && directiveFrom < to) {
    nextMode = format(input, directiveFrom, to - directiveFrom, nextMode)
  }
  return { column, fixed, mode, nextMode, quote }
}

const formatId = { auto: 0, fixed: 1, free: 2 }

export const sourceContext: ContextTracker<Source> = new ContextTracker<Source>({
  start: { mode: 'auto', nextMode: 'auto', quote: 0, column: 0, fixed: true },
  hash({ column, fixed, mode, nextMode, quote }) {
    const formats = formatId[mode] * 3 + formatId[nextMode]
    return (((column * 2 + Number(fixed)) * 9 + formats) * 64 + quote) * 0x10000
  },
  shift(source, term, stack, input) {
    return advance(
      source,
      input,
      0,
      stack.pos - input.pos,
      term === terms.Directive ? 0 : undefined,
    )
  },
  reuse(source, node, _stack, input) {
    let offset = 0
    node.iterate({
      enter({ type, from, to }) {
        if (type.id !== terms.Directive) return
        source = advance(source, input, offset, to, from)
        offset = to
      },
    })
    return advance(source, input, offset, node.length)
  },
})

function rest(input: InputStream, term: number, limit = Infinity) {
  let length = 0
  while (length < limit && !eol(input.peek(length))) length++
  input.acceptToken(term, length)
}

function recordEnd(input: InputStream, source: Source) {
  const remaining = 72 - source.column
  if (source.mode === 'free' || !source.fixed || remaining < 0) return Infinity
  if (source.mode === 'fixed') return remaining
  if (!eol(input.peek(remaining + 8))) return Infinity
  if (source.column < 7 && !/^[ 0-9]{6}[ */D-]/i.test(chars(input, -source.column, 7)))
    return Infinity
  for (let i = 0; i < remaining + 8; i++) {
    if (eol(input.peek(i))) return Infinity
  }
  return remaining
}

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    if (eol(c)) return
    const source = stack.context as Source
    const { column, fixed } = source
    const free = source.mode === 'free'
    if (
      !free &&
      column === 0 &&
      /^\d{6}$/.test(chars(input, 0, 6)) &&
      (eol(input.peek(6)) || /[ */D-]/i.test(chars(input, 6, 1)))
    ) {
      input.acceptToken(terms.SequenceNumber, 6)
      return
    }
    const limit = recordEnd(input, source)
    if (limit === 0) return rest(input, terms.IdentificationArea)
    if (!free && fixed && column === 6) {
      if (c === DASH) return input.acceptToken(terms.Continuation, 1)
      if (c === STAR || c === SLASH) return rest(input, terms.Comment, limit)
      if (/d/i.test(chars(input, 0, 1))) return input.acceptToken(terms.DebugIndicator, 1)
    }
    if (c === STAR && ((limit > 1 && input.peek(1) === GREATER) || (!free && column === 0)))
      return rest(input, terms.Comment, limit)
    if (
      (column === 0 || (!free && column === 7 && fixed)) &&
      /^(?:process|cbl)\s/i.test(chars(input, 0, 8))
    )
      return rest(input, terms.Directive, limit)
    if (c === GREATER && limit > 1 && input.peek(1) === GREATER)
      return rest(input, terms.Directive, limit)
    if (
      !free &&
      fixed &&
      column >= 11 &&
      column < 72 &&
      c !== SPACE &&
      stack.canShift(terms.commentText)
    )
      return rest(input, terms.commentText, limit)
    const start = limit > 1 && /^[xnz]['"]/i.test(chars(input, 0, 2)) ? 1 : 0
    const quote = input.peek(start)
    if (quote !== SINGLE_QUOTE && quote !== DOUBLE_QUOTE) return
    let end = start + 1
    if (
      !free &&
      fixed &&
      column >= 7 &&
      start === 0 &&
      source.quote === quote &&
      end < limit &&
      input.peek(end) === quote
    )
      end++
    while (end < limit && !eol(input.peek(end))) {
      if (input.peek(end++) === quote) {
        if (end === limit || input.peek(end) !== quote) {
          input.acceptToken(terms.String, end)
          return
        }
        end++
      }
    }
    let lineEnd = end
    while (!eol(input.peek(lineEnd))) lineEnd++
    const newline = input.peek(lineEnd) === CR && input.peek(lineEnd + 1) === LF ? 2 : 1
    if (!free && /^[ 0-9]{6}-/.test(chars(input, lineEnd + newline, 7)))
      input.acceptToken(terms.String, end)
  },
  { contextual: true },
)

export const picture: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!stack.canShift(terms.Picture)) return
    const limit = recordEnd(input, stack.context as Source)
    if (/^is(?:\s|$)/i.test(chars(input, 0, Math.min(limit, 3)))) return
    let end = 0
    while (end < limit && /[a-z0-9$+,*/().-]/i.test(chars(input, end, 1))) end++
    if (end && (input.peek(end - 1) === DOT || input.peek(end - 1) === COMMA)) end--
    if (end > 0) input.acceptToken(terms.Picture, end)
  },
  { contextual: true },
)

export const words: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const limit = recordEnd(input, stack.context as Source)
    const char = (at: number) => (at < limit ? String.fromCharCode(input.peek(at)) : '')
    const first = char(0)
    if (/[+*/=:<>$&-]/.test(first)) {
      const pair = first + char(1)
      if (pair === '==') input.acceptToken(terms.Delimiter, 2)
      else input.acceptToken(terms.Operator, ['<=', '>=', '<>', '**'].includes(pair) ? 2 : 1)
      return
    }
    if (!/\w/.test(first)) return
    let end = 0
    while (/\d/.test(char(end))) end++
    if (end > 0) {
      const next = char(end)
      if (next === '.' && /\d/.test(char(end + 1))) {
        end += 2
        while (/\d/.test(char(end))) end++
        return input.acceptToken(terms.number, end)
      }
      if (next === '-' && /[a-z_]/i.test(char(end + 1))) end++
      else if (!/[a-z_]/i.test(next)) return input.acceptToken(terms.number, end)
    }
    while (/\w/.test(char(end)) || (char(end) === '-' && /\w/.test(char(end + 1)))) end++
    input.acceptToken(terms.Identifier, end)
  },
  { contextual: true },
)
