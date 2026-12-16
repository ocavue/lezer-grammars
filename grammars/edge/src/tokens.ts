import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  TAB,
  LF,
  CR,
  SPACE,
  BANG,
  DOUBLE,
  SINGLE,
  LPAREN,
  RPAREN,
  MINUS,
  AT,
  BACKSLASH,
  BACKTICK,
  LEFT,
  RIGHT,
  TILDE,
} from './unicode.ts'

function lineStart(input: InputStream) {
  let i = -1
  while (input.peek(i) === SPACE || input.peek(i) === TAB) i--
  return input.peek(i) < 0 || input.peek(i) === LF || input.peek(i) === CR
}

function tagLength(input: InputStream) {
  let i = input.peek(1) === BANG ? 2 : 1
  if (!/[a-z_]/i.test(String.fromCharCode(input.peek(i)))) return 0
  while (/[\w.:-]/.test(String.fromCharCode(input.peek(i)))) i++
  if (input.peek(i) === LPAREN) return i
  let end = i
  if (input.peek(end) === TILDE) end++
  while (input.peek(end) === SPACE || input.peek(end) === TAB) end++
  return [LF, CR, -1].includes(input.peek(end)) ? i : 0
}

export const trim: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === TILDE) input.acceptToken(terms.Trim, 1)
})

export const content: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  while (input.next >= 0) {
    const escaped = input.next === AT && input.peek(1) === LEFT && input.peek(2) === LEFT
    if (escaped || (input.next === LEFT && input.peek(1) === LEFT)) {
      if (input.pos > start) break
      if (escaped) input.advance()
      input.advance(2)
      const raw = input.peek(0) === LEFT
      if (raw) input.advance()
      const comment = !escaped && !raw && input.peek(0) === MINUS && input.peek(1) === MINUS
      if (!escaped && !comment) return input.acceptToken(raw ? terms.RawOpen : terms.Open)
      if (comment) input.advance(2)
      while (input.peek(0) >= 0) {
        if (
          input.peek(0) === RIGHT &&
          input.peek(1) === RIGHT &&
          (!raw || input.peek(2) === RIGHT) &&
          (!comment || (input.peek(-1) === MINUS && input.peek(-2) === MINUS))
        ) {
          input.advance(raw ? 3 : 2)
          break
        }
        input.advance()
      }
      return input.acceptToken(comment ? terms.Comment : terms.EscapedInterpolation)
    }
    if (input.next === AT && lineStart(input)) {
      const length = tagLength(input)
      if (length) {
        if (input.pos > start) break
        input.advance(length)
        return input.acceptToken(input.peek(0) === LPAREN ? terms.CallName : terms.TagName)
      }
    }
    input.advance()
  }
  if (input.pos > start) input.acceptToken(terms.Text)
})

export const code: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const argument = stack.canShift(terms.Argument)
    const start = input.pos
    let depth = 0,
      quote = 0
    while (input.next >= 0) {
      const c = input.next
      if (quote) {
        if (c === BACKSLASH && input.peek(1) >= 0) input.advance()
        else if (c === quote) quote = 0
      } else if (c === DOUBLE || c === SINGLE || c === BACKTICK) quote = c
      else if (c === (argument ? LPAREN : LEFT)) {
        if (!argument && !depth && input.peek(1) === LEFT) break
        depth++
      } else if (c === (argument ? RPAREN : RIGHT)) {
        if (!depth && (argument || input.peek(1) === RIGHT)) break
        if (depth) depth--
      } else if (c === LF && input.peek(1) === AT) break
      input.advance()
    }
    if (input.pos > start) input.acceptToken(argument ? terms.Argument : terms.Expression)
  },
  { contextual: true },
)
