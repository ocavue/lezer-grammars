import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  OPEN,
  STAR,
  CLOSE,
  EQUALS,
  DOT,
  ZERO,
  NINE,
  CARET,
  LF,
  CR,
  TAB,
  SPACE,
  VT,
  FF,
  NBSP,
  BOM,
  RIGHT_BRACKET,
  RIGHT_BRACE,
  PLUS,
  MINUS,
  BACKTICK,
} from './unicode.ts'

function space(code: number): boolean {
  return (
    code === SPACE || code === TAB || code === VT || code === FF || code === NBSP || code === BOM
  )
}

export const trivia: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (space(input.next)) {
    while (space(input.next)) input.advance()
    input.acceptToken(terms.space)
    return
  }
  if (input.next !== OPEN || input.peek(1) !== STAR) return
  input.advance(2)
  let depth = 1
  while (depth > 0 && input.peek(0) >= 0) {
    const first = input.peek(0)
    const second = input.advance()
    if (first === OPEN && second === STAR) {
      depth++
      input.advance()
    } else if (first === STAR && second === CLOSE) {
      depth--
      input.advance()
    }
  }
  input.acceptToken(terms.Comment)
})

function digit(code: number): boolean {
  return code >= ZERO && code <= NINE
}

function radixDigit(code: number): boolean {
  return /[a-z0-9]/i.test(String.fromCharCode(code))
}

function sign(code: number): boolean {
  return code === PLUS || code === MINUS
}

function mantissa(
  input: InputStream,
  start: number,
  valid: (code: number) => boolean,
  end = start,
): number {
  while (valid(input.peek(end))) end++
  if (
    input.peek(end) === DOT &&
    input.peek(end + 1) !== DOT &&
    (end > start || valid(input.peek(end + 1)))
  ) {
    end++
    while (valid(input.peek(end))) end++
  }
  return end
}

export const numbers: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === EQUALS) {
    if (input.peek(1) === DOT && !digit(input.peek(2))) {
      input.advance(2)
      input.acceptToken(terms.unset)
    }
    return
  }
  if (!digit(input.next) && input.next !== DOT) return
  let end = 0
  while (digit(input.peek(end))) end++
  if (end > 0 && input.peek(end) === CARET && input.peek(end + 1) === CARET) {
    const baseEnd = mantissa(input, end + 2, radixDigit)
    if (baseEnd > end + 2) end = baseEnd
  } else {
    end = mantissa(input, 0, digit, end)
  }
  if (end === 0) return
  if (input.peek(end) === BACKTICK) {
    end++
    let start = end
    if (input.peek(start) === BACKTICK) start++
    if (sign(input.peek(start))) start++
    const precisionEnd = mantissa(input, start, digit)
    if (precisionEnd > start) end = precisionEnd
  }
  if (input.peek(end) === STAR && input.peek(end + 1) === CARET) {
    let start = end + 2
    if (sign(input.peek(start))) start++
    if (digit(input.peek(start))) {
      end = start + 1
      while (digit(input.peek(end))) end++
    }
  }
  input.advance(end)
  input.acceptToken(terms.Number)
})

function beforeTrivia(input: InputStream): number {
  let offset = -1
  while (true) {
    while (space(input.peek(offset))) offset--
    if (input.peek(offset) !== CLOSE || input.peek(offset - 1) !== STAR) return input.peek(offset)
    offset -= 2
    let depth = 1
    while (depth > 0) {
      const c = input.peek(offset--)
      if (c < 0) return c
      if (c === CLOSE && input.peek(offset) === STAR) {
        depth++
        offset--
      } else if (c === STAR && input.peek(offset) === OPEN) {
        depth--
        offset--
      }
    }
  }
}

export const lineBreaks: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== LF && input.next !== CR) return
    if (!stack.canShift(terms.lineBreak)) return
    const last = beforeTrivia(input)
    if (last === RIGHT_BRACKET || last === RIGHT_BRACE || last === CLOSE) return
    input.advance()
    input.acceptToken(terms.lineBreak)
  },
  { contextual: true },
)
