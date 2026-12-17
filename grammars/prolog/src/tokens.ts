import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  ASCII_LIMIT,
  EXTRA_DIGITS,
  HIGH_SURROGATE_START,
  LOW_SURROGATE_START,
  SURROGATE_END,
  OPEN,
  PERCENT,
  SLASH,
  STAR,
} from './unicode.ts'

const graphic = /[#$&*\-./:?@\\^+<=>~]/u
const words = new Set(['is', 'mod', 'rem', 'div', 'rdiv', 'xor', 'as'])

export const scan: ExternalTokenizer = new ExternalTokenizer((input) => {
  const char = () => {
    const first = input.next
    if (first >= HIGH_SURROGATE_START && first < LOW_SURROGATE_START) {
      const second = input.peek(1)
      if (second >= LOW_SURROGATE_START && second <= SURROGATE_END)
        return String.fromCharCode(first, second)
    }
    return String.fromCharCode(first)
  }
  const comment = () => input.next === SLASH && input.peek(1) === STAR
  if (comment()) {
    let depth = 0
    do {
      if (comment()) {
        input.advance(2)
        depth++
      } else if (input.next === STAR && input.peek(1) === SLASH) {
        input.advance(2)
        depth--
      } else input.advance()
    } while (depth && input.next >= 0)
    input.acceptToken(terms.BlockComment)
    return
  }
  let text = ''
  if (/[\p{XID_Start}_]/u.test(char())) {
    const variable = /[\p{Lu}_]/u.test(char())
    do {
      const current = char()
      text += current
      input.advance(current.length)
    } while (/\p{XID_Continue}/u.test(char()) || EXTRA_DIGITS.includes(char()))
    input.acceptToken(
      variable
        ? terms.Variable
        : input.next === OPEN
          ? terms.Functor
          : words.has(text)
            ? terms.Operator
            : terms.Atom,
    )
    return
  }
  if (input.next >= ASCII_LIMIT && /[\p{S}\p{Pc}\p{Pd}\p{Po}]/u.test(char())) {
    input.advance(char().length)
    input.acceptToken(input.next === OPEN ? terms.Functor : terms.Atom)
    return
  }
  if (char() === ';') {
    input.advance()
    input.acceptToken(terms.Operator)
    return
  }
  if (!graphic.test(char())) return
  do {
    text += char()
    input.advance()
  } while (graphic.test(char()) && !comment())
  if (
    text === '.' &&
    (input.next < 0 ||
      input.next === PERCENT ||
      comment() ||
      /\p{Pattern_White_Space}/u.test(char()))
  )
    input.acceptToken(terms.End)
  else if (text === ':-') input.acceptToken(terms.ruleOp)
  else if (text === '?-') input.acceptToken(terms.queryOp)
  else if (text === '-->') input.acceptToken(terms.dcgOp)
  else input.acceptToken(terms.Operator)
})
