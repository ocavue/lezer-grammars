import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  DOT,
  LOWER_A,
  LOWER_E,
  LOWER_Z,
  MINUS,
  NINE,
  PLUS,
  UNDERSCORE,
  UPPER_A,
  UPPER_E,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

const durationUnit =
  /^(?:[dhms]|ms|min|sec|(?:day|hour|hr|minute|second|tick)s?|(?:milli|micro|nano)(?:s|sec|seconds?)?)$/u

function digit(code: number): boolean {
  return code >= ZERO && code <= NINE
}

function nameStart(code: number): boolean {
  return (
    code === UNDERSCORE ||
    (code >= UPPER_A && code <= UPPER_Z) ||
    (code >= LOWER_A && code <= LOWER_Z)
  )
}

function digitsEnd(input: InputStream, offset: number): number {
  while (digit(input.peek(offset))) offset++
  return offset
}

function exponentEnd(input: InputStream, offset: number): number {
  const marker = input.peek(offset)
  if (marker !== LOWER_E && marker !== UPPER_E) return 0
  offset++
  const sign = input.peek(offset)
  if (sign === PLUS || sign === MINUS) offset++
  if (!digit(input.peek(offset))) return 0
  const end = digitsEnd(input, offset)
  return nameStart(input.peek(end)) ? 0 : end
}

export const numericTokens: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (!digit(input.next)) return
  const integer = digitsEnd(input, 0)
  const dot = input.peek(integer) === DOT
  const fraction = dot ? digitsEnd(input, integer + 1) : integer
  const exponent = exponentEnd(input, fraction)
  let end = exponent || fraction
  let term = terms.Number
  if (!exponent && nameStart(input.peek(fraction))) {
    let suffix = ''
    while (nameStart(input.peek(end)) || digit(input.peek(end))) {
      suffix += String.fromCharCode(input.peek(end))
      end++
    }
    if ((!dot || fraction > integer + 1) && durationUnit.test(suffix)) {
      term = terms.Duration
    } else if (dot) {
      end = integer
    } else if (integer !== 1 || input.next !== ZERO || !/^x[a-f0-9]+$/iu.test(suffix)) {
      term = terms.digitName
    }
  } else if (
    dot &&
    fraction === integer + 1 &&
    input.peek(fraction) === DOT &&
    input.peek(fraction + 1) !== DOT
  ) {
    end = integer
  }
  input.advance(end)
  input.acceptToken(term)
})
