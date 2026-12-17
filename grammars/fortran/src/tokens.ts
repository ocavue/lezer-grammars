import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  TAB,
  LF,
  CR,
  SPACE,
  BANG,
  DOUBLE_QUOTE,
  PERCENT,
  AMP,
  QUOTE,
  OPEN,
  STAR,
  DOT,
  ZERO,
  NINE,
  COLON,
  EQUAL,
  UPPER_A,
  UPPER_C,
  UPPER_Z,
  UNDERSCORE,
  LOWER_A,
  LOWER_C,
  LOWER_Z,
} from './unicode.ts'

function letter(c: number) {
  return (c >= UPPER_A && c <= UPPER_Z) || (c >= LOWER_A && c <= LOWER_Z)
}
function digit(c: number) {
  return c >= ZERO && c <= NINE
}
function blank(c: number) {
  return c === SPACE || c === TAB
}
function newline(c: number) {
  return c === LF || c === CR
}
function skipBlanks(input: InputStream, pos: number) {
  while (blank(input.peek(pos))) pos++
  return pos
}
function lineEnd(input: InputStream, pos: number) {
  while (input.peek(pos) >= 0 && !newline(input.peek(pos))) pos++
  return pos
}
function afterBreak(input: InputStream, pos: number) {
  return pos + (input.peek(pos) === CR && input.peek(pos + 1) === LF ? 2 : 1)
}

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    if (c === AMP) {
      let end = skipBlanks(input, 1)
      if (input.peek(end) === BANG) end = lineEnd(input, end)
      if (newline(input.peek(end))) {
        do {
          end = skipBlanks(input, afterBreak(input, end))
          if (input.peek(end) === BANG) end = lineEnd(input, end)
        } while (newline(input.peek(end)))
        if (input.peek(end) === AMP) end++
        input.advance(end)
        input.acceptToken(terms.LineContinuation)
      }
      return
    }
    if (digit(c)) {
      let end = 1
      while (digit(input.peek(end))) end++
      if (end <= 5 && stack.canShift(terms.Label)) {
        input.advance(end)
        input.acceptToken(terms.Label)
      } else if (input.peek(end) === DOT && letter(input.peek(end + 1))) {
        let i = end + 2
        while (letter(input.peek(i))) i++
        if (input.peek(i) === DOT) {
          input.advance(end)
          input.acceptToken(terms.integerLiteral)
        }
      }
      return
    }
    if (stack.dialectEnabled(terms.Dialect_free)) return
    const fixed = stack.dialectEnabled(terms.Dialect_fixed)
    if (newline(c)) {
      const start = afterBreak(input, 0)
      for (let i = start; i < start + 5; i++) if (input.peek(i) !== SPACE) return
      const marker = input.peek(start + 5)
      if (
        marker > SPACE &&
        marker !== ZERO &&
        (fixed ||
          digit(marker) ||
          (!letter(marker) &&
            marker !== BANG &&
            marker !== QUOTE &&
            marker !== DOUBLE_QUOTE &&
            marker !== OPEN))
      ) {
        input.advance(start + 6)
        input.acceptToken(terms.LineContinuation)
      }
    } else if (
      (c === STAR || c === UPPER_C || c === LOWER_C) &&
      (input.peek(-1) < 0 || newline(input.peek(-1)))
    ) {
      const next = input.peek(skipBlanks(input, 1))
      if (
        fixed ||
        c === STAR ||
        ((blank(input.peek(1)) ||
          (!letter(input.peek(1)) && !digit(input.peek(1)) && input.peek(1) !== UNDERSCORE)) &&
          next !== EQUAL &&
          next !== PERCENT &&
          next !== OPEN &&
          next !== COLON)
      ) {
        input.advance(lineEnd(input, 1))
        input.acceptToken(terms.fixedComment)
      }
    }
  },
  { contextual: true },
)

const heads = new Map<string, number>()
function register(token: number, list: string) {
  for (const word of list.split(' ')) heads.set(word, token)
}
register(terms.UnitKeyword, 'program module subroutine function')
register(terms.TypeName, 'integer real logical character complex double type class procedure')
register(
  terms.ControlKeyword,
  'if then else elseif endif do enddo cycle exit select case endselect where elsewhere endwhere forall endforall goto go return stop error pause continue while associate endassociate block endblock critical endcritical change team sync lock unlock event fail',
)
register(
  terms.IOKeyword,
  'print read write format open close rewind backspace endfile flush inquire wait',
)
register(terms.CallKeyword, 'call')
register(
  terms.Keyword,
  'use import implicit contains end endprogram endmodule endsubroutine endfunction endtype endinterface submodule endsubmodule interface abstract enum endenum enumerator sequence data blockdata endblockdata entry include common equivalence namelist save dimension codimension parameter public private protected allocate deallocate nullify allocatable pointer target external intrinsic optional intent value volatile asynchronous contiguous bind generic final pass nopass pure impure elemental recursive non_recursive deferred non_overridable moduleprocedure assign',
)

const modifiers = new Set(
  'then else if do while concurrent default case select rank is class type where forall associate block critical team to go result only none kind len precision in out inout stat errmsg source mold operator assignment extends function subroutine program module procedure interface pure recursive elemental integer real logical character complex double call print write read stop exit cycle return continue'.split(
    ' ',
  ),
)
const comparisons = new Set(['eq', 'ne', 'lt', 'le', 'gt', 'ge'])
const logical = new Set(['not', 'and', 'or', 'eqv', 'neqv'])

export const words: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const dotted = input.next === DOT
    let end = dotted ? 1 : 0
    if (!letter(input.peek(end))) return
    let word = ''
    while (
      letter(input.peek(end)) ||
      (!dotted && (digit(input.peek(end)) || input.peek(end) === UNDERSCORE))
    ) {
      word += String.fromCharCode(input.peek(end++))
    }
    word = word.toLowerCase()
    if (dotted) {
      if (input.peek(end) !== DOT) return
      end++
      let token = terms.DefinedOp
      if (word === 'true' || word === 'false') {
        token = terms.Boolean
        if (input.peek(end) === UNDERSCORE) {
          end++
          while (
            letter(input.peek(end)) ||
            digit(input.peek(end)) ||
            input.peek(end) === UNDERSCORE
          )
            end++
        }
      } else if (comparisons.has(word)) token = terms.CompareOp
      else if (logical.has(word)) token = terms.LogicOp
      input.advance(end)
      input.acceptToken(token)
      return
    }
    if (
      (word === 'b' || word === 'o' || word === 'z') &&
      (input.peek(end) === QUOTE || input.peek(end) === DOUBLE_QUOTE)
    )
      return
    let token = terms.identifier
    const head = heads.get(word)
    if (head !== undefined || modifiers.has(word)) {
      const pos = skipBlanks(input, end)
      const next = input.peek(pos)
      if (
        next !== EQUAL &&
        next !== PERCENT &&
        (next !== COLON || input.peek(pos + 1) === COLON || word === 'only')
      ) {
        if (head !== undefined && stack.canShift(head)) token = head
        else if ((modifiers.has(word) || head === terms.Keyword) && stack.canShift(terms.Modifier))
          token = terms.Modifier
      }
    }
    input.advance(end)
    input.acceptToken(token)
  },
  { contextual: true },
)
