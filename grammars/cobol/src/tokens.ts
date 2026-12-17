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
LINE NEXT NO NOT OCCURS OF OFF ON OR ORGANIZATION OTHER OUTPUT OVERFLOW PACKED-DECIMAL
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

interface Source {
  free: boolean
  column: number
  fixed: boolean
}

function format(input: InputStream, offset: number, free: boolean) {
  const mode = /^>>\s*source\s+(?:format\s+)?(?:is\s+)?(free|fixed)\b/i.exec(
    chars(input, offset, 64),
  )
  return mode ? mode[1]?.toUpperCase() === 'FREE' : free
}

function advance(source: Source, input: InputStream, length: number, free: boolean): Source {
  let { column, fixed } = source
  for (let i = 0; i < length; i++) {
    const c = input.peek(i)
    if (eol(c)) {
      column = 0
      fixed = true
    } else {
      if (column < 6 && c !== SPACE && !/\d/.test(String.fromCharCode(c))) fixed = false
      if (column === 6 && !/[ */D-]/i.test(String.fromCharCode(c))) fixed = false
      column = Math.min(81, column + 1)
    }
  }
  return { column, fixed, free }
}

export const sourceContext: ContextTracker<Source> = new ContextTracker<Source>({
  start: { free: false, column: 0, fixed: true },
  hash: ({ column, fixed, free }) => column * 4 + Number(fixed) * 2 + Number(free),
  shift(source, term, stack, input) {
    const length = stack.pos - input.pos
    return advance(
      source,
      input,
      length,
      term === terms.Directive && length > 0 ? format(input, 0, source.free) : source.free,
    )
  },
  reuse(source, node, _stack, input) {
    let free = source.free
    node.iterate({
      enter({ type, from }) {
        if (type.id === terms.Directive) free = format(input, from, free)
      },
    })
    return advance(source, input, node.length, free)
  },
})

function rest(input: InputStream, term: number, limit = Infinity) {
  let length = 0
  while (length < limit && !eol(input.peek(length))) length++
  input.acceptToken(term, length)
}

function recordEnd(input: InputStream, source: Source) {
  const remaining = 72 - source.column
  if (source.free || !source.fixed || remaining < 0 || !eol(input.peek(remaining + 8)))
    return Infinity
  return chars(input, 0, remaining + 8).length === remaining + 8 ? remaining : Infinity
}

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    if (eol(c)) return
    const source = stack.context as Source
    const { free, column, fixed } = source
    if (
      !free &&
      column === 0 &&
      /^\d{6}$/.test(chars(input, 0, 6)) &&
      (eol(input.peek(6)) || /[ */D-]/i.test(chars(input, 6, 1)))
    ) {
      input.acceptToken(terms.SequenceNumber, 6)
      return
    }
    if (!free && fixed && column === 72 && recordEnd(input, source) === 0)
      return rest(input, terms.IdentificationArea)
    if (!free && fixed && column === 6) {
      if (c === DASH) return input.acceptToken(terms.Continuation, 1)
      if (c === STAR || c === SLASH) return rest(input, terms.Comment, recordEnd(input, source))
      if (/d/i.test(chars(input, 0, 1)) && input.peek(1) === SPACE)
        return input.acceptToken(terms.DebugIndicator, 1)
    }
    if (c === STAR && (input.peek(1) === GREATER || (!free && column === 0)))
      return rest(input, terms.Comment, recordEnd(input, source))
    if (
      (column === 0 || (!free && column === 7 && fixed)) &&
      /^(?:process|cbl)\s/i.test(chars(input, 0, 8))
    )
      return rest(input, terms.Directive, recordEnd(input, source))
    if (c === GREATER && input.peek(1) === GREATER) return rest(input, terms.Directive)
    if (
      !free &&
      fixed &&
      column >= 11 &&
      column < 72 &&
      c !== SPACE &&
      stack.canShift(terms.commentText)
    )
      return rest(input, terms.commentText, recordEnd(input, source))
    if (
      /n/i.test(chars(input, 0, 1)) &&
      /^next\s+sentence\b/i.test(chars(input, 0, 32)) &&
      stack.canShift(terms.nextKeyword)
    )
      return input.acceptToken(terms.nextKeyword, 4)
    const start = /^[xnz]['"]/i.test(chars(input, 0, 2)) ? 1 : 0
    const quote = input.peek(start)
    if (quote !== SINGLE_QUOTE && quote !== DOUBLE_QUOTE) return
    const limit = recordEnd(input, source)
    let end = start + 1
    while (end < limit && !eol(input.peek(end))) {
      if (input.peek(end++) === quote) {
        if (end === limit || input.peek(end) !== quote) {
          input.acceptToken(terms.String, end)
          return
        }
        end++
      }
    }
    const lineEnd = end === limit ? end + 8 : end
    const newline = input.peek(lineEnd) === CR && input.peek(lineEnd + 1) === LF ? 2 : 1
    if (!free && /^[ 0-9]{6}-/.test(chars(input, lineEnd + newline, 7)))
      input.acceptToken(terms.String, end)
  },
  { contextual: true },
)

export const picture: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!stack.canShift(terms.Picture) || /^is\s/i.test(chars(input, 0, 3))) return
    let end = 0
    while (/[a-z0-9$+,*/().-]/i.test(chars(input, end, 1))) end++
    if (input.peek(end - 1) === DOT || input.peek(end - 1) === COMMA) end--
    if (end > 0) input.acceptToken(terms.Picture, end)
  },
  { contextual: true },
)
