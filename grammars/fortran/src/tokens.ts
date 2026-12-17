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

function fixedComment(input: InputStream, start: number, fixed: boolean) {
  const c = input.peek(start)
  if (c === STAR) return true
  if (c !== UPPER_C && c !== LOWER_C) return false
  if (fixed) return true
  const second = input.peek(start + 1)
  if (letter(second) || digit(second) || second === UNDERSCORE) return false
  const next = input.peek(skipBlanks(input, start + 1))
  return next !== EQUAL && next !== PERCENT && next !== OPEN && next !== COLON
}

function fixedMarker(input: InputStream, start: number, fixed: boolean) {
  for (let i = start; i < start + 5; i++) if (input.peek(i) !== SPACE) return false
  const marker = input.peek(start + 5)
  return (
    marker > SPACE &&
    marker !== ZERO &&
    (fixed ||
      (!letter(marker) &&
        marker !== BANG &&
        marker !== QUOTE &&
        marker !== DOUBLE_QUOTE &&
        marker !== OPEN))
  )
}

function freeContinuation(input: InputStream, pos: number, quoted: boolean) {
  let end = skipBlanks(input, pos + 1)
  if (!quoted && input.peek(end) === BANG) end = lineEnd(input, end)
  if (!newline(input.peek(end))) return -1
  do {
    end = skipBlanks(input, afterBreak(input, end))
    if (input.peek(end) === BANG) end = lineEnd(input, end)
  } while (newline(input.peek(end)))
  if (input.peek(end) === AMP) return end + 1
  return quoted ? -1 : end
}

function readString(input: InputStream, start: number, free: boolean, fixed: boolean) {
  const quote = input.peek(start)
  let pos = start + 1
  while (true) {
    const c = input.peek(pos)
    if (c < 0) return
    if (c === quote) {
      pos++
      if (input.peek(pos) !== quote) {
        input.advance(pos)
        input.acceptToken(terms.String)
        return
      }
    } else if (c === AMP && !fixed) {
      const end = freeContinuation(input, pos, true)
      if (end >= 0) {
        pos = end
        continue
      }
    } else if (newline(c)) {
      if (free) return
      do {
        pos = afterBreak(input, pos)
        if (fixedMarker(input, pos, fixed)) break
        const next = skipBlanks(input, pos)
        if (
          !newline(input.peek(next)) &&
          input.peek(next) !== BANG &&
          !fixedComment(input, pos, fixed)
        )
          return
        pos = lineEnd(input, next)
        if (!newline(input.peek(pos))) return
      } while (true)
      pos += 6
      continue
    }
    pos++
  }
}

function fixedLabel(input: InputStream, fixed: boolean) {
  let offset = 5
  while (offset >= 0) {
    const previous = input.peek(offset - 6)
    if (previous < 0 || newline(previous)) break
    if (previous !== SPACE && !digit(previous)) return false
    offset--
  }
  if (offset < 0) return false
  const marker = input.peek(offset)
  if (marker !== ZERO && !(fixed && marker === SPACE)) return false
  let end = 0
  for (let i = 0; i < offset; i++) {
    const c = input.peek(i)
    if (digit(c)) end = i + 1
    else if (c !== SPACE) return false
  }
  if (offset === 0) {
    input.advance()
    input.acceptToken(terms.padding)
  } else {
    input.advance(end)
    input.acceptToken(terms.Label)
  }
  return true
}

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    const free = stack.dialectEnabled(terms.Dialect_free)
    const fixed = stack.dialectEnabled(terms.Dialect_fixed)
    if (c === QUOTE || c === DOUBLE_QUOTE) {
      readString(input, 0, free, fixed)
      return
    }
    if (c === AMP && !fixed) {
      const end = freeContinuation(input, 0, false)
      if (end >= 0) {
        input.advance(end)
        input.acceptToken(terms.LineContinuation)
      }
      return
    }
    if (digit(c)) {
      if (!free && fixedLabel(input, fixed)) return
      let end = 1
      while (digit(input.peek(end))) end++
      if (
        input.peek(end) === UNDERSCORE &&
        (input.peek(end + 1) === QUOTE || input.peek(end + 1) === DOUBLE_QUOTE)
      ) {
        readString(input, end + 1, free, fixed)
      } else if (end <= 5 && stack.canShift(terms.Label)) {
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
    if (free) return
    if (newline(c)) {
      const start = afterBreak(input, 0)
      if (fixedMarker(input, start, fixed)) {
        input.advance(start + 6)
        input.acceptToken(terms.LineContinuation)
      } else {
        const next = input.peek(skipBlanks(input, start))
        if (newline(next) || next === BANG || fixedComment(input, start, fixed)) {
          input.advance(start)
          input.acceptToken(terms.padding)
        }
      }
    } else if (fixedComment(input, 0, fixed) && (input.peek(-1) < 0 || newline(input.peek(-1)))) {
      input.advance(lineEnd(input, 1))
      input.acceptToken(terms.fixedComment)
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
