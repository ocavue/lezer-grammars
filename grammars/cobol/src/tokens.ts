import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LF, CR, DOUBLE_QUOTE, SINGLE_QUOTE, STAR, DASH, DOT, SLASH, GREATER } from './unicode.ts'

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

function rest(input: InputStream, term: number) {
  while (!eol(input.next)) input.advance()
  input.acceptToken(term)
}

export const layout: ExternalTokenizer = new ExternalTokenizer((input) => {
  const c = input.next
  if (eol(c)) return
  if (eol(input.peek(-1))) {
    const prefix = chars(input, 0, 6)
    if (/^\d{6}$/.test(prefix) && (eol(input.peek(6)) || /[ */D-]/i.test(chars(input, 6, 1)))) {
      input.acceptToken(terms.SequenceNumber, 6)
      return
    }
  }
  if (
    (c === STAR || c === DASH || c === SLASH) &&
    eol(input.peek(-7)) &&
    input.pos >= 6 &&
    /^[ 0-9]{6}$/.test(chars(input, -6, 6))
  ) {
    if (c === DASH) input.acceptToken(terms.Continuation, 1)
    else rest(input, terms.Comment)
    return
  }
  if (c === STAR && (input.peek(1) === GREATER || eol(input.peek(-1))))
    return rest(input, terms.Comment)
  if (
    (eol(input.peek(-1)) ||
      (input.pos >= 7 && eol(input.peek(-8)) && /^[ 0-9]{6} $/.test(chars(input, -7, 7)))) &&
    /^(?:process|cbl)\s/i.test(chars(input, 0, 8))
  )
    return rest(input, terms.Directive)
  if (c === GREATER && input.peek(1) === GREATER) return rest(input, terms.Directive)
  if (
    input.pos >= 72 &&
    eol(input.peek(-73)) &&
    /^[ 0-9]{6} /.test(chars(input, -72, 7)) &&
    chars(input, -72, 72).length === 72 &&
    chars(input, 0, 9).length === 8
  ) {
    rest(input, terms.IdentificationArea)
    return
  }
  const start = /^[xnz]['"]/i.test(chars(input, 0, 2)) ? 1 : 0
  const quote = input.peek(start)
  if (quote !== SINGLE_QUOTE && quote !== DOUBLE_QUOTE) return
  let end = start + 1
  while (!eol(input.peek(end))) {
    if (input.peek(end++) === quote) {
      if (input.peek(end) !== quote) {
        input.acceptToken(terms.String, end)
        return
      }
      end++
    }
  }
  const newline = input.peek(end) === CR && input.peek(end + 1) === LF ? 2 : 1
  if (/^[ 0-9]{6}-/.test(chars(input, end + newline, 7))) input.acceptToken(terms.String, end)
})

export const picture: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!stack.canShift(terms.Picture) || /^is\s/i.test(chars(input, 0, 3))) return
    let end = 0
    while (/[a-z0-9$+,*/().-]/i.test(chars(input, end, 1))) end++
    if (input.peek(end - 1) === DOT) end--
    if (end > 0) input.acceptToken(terms.Picture, end)
  },
  { contextual: true },
)
