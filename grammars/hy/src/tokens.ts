import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  COLON,
  LEFT_PAREN,
  RIGHT_PAREN,
  SEMICOLON,
  LF,
  CR,
  HASH,
  OPEN,
  CLOSE,
  QUOTE,
  BACKSLASH,
  LEFT_BRACE,
  RIGHT_BRACE,
} from './unicode.ts'

const definitions = new Set(['defn', 'defmacro', 'defreader', 'defclass'])
const special = new Set(
  'if when cond do and or not is in for while break continue try except finally else raise with return yield await fn let setv setx del import require assert global nonlocal match case pass quote quasiquote unquote unquote-splice eval-and-compile eval-when-compile export lfor dfor sfor gfor'.split(
    ' ',
  ),
)
const decimal = /^(?:NaN|Inf|(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?)$/

function asciiDigit(digit: string) {
  const code = digit.codePointAt(0)!
  let start = code
  while (/\p{Nd}/u.test(String.fromCodePoint(start - 1))) start--
  return String((code - start) % 10)
}

function numeric(text: string) {
  if (/^[+-]j$/i.test(text)) return true
  const value = text
    .replaceAll(/(?!\d)\p{Nd}/gu, asciiDigit)
    .replaceAll(/(?!^)[_,]/g, '')
    .replace(/^[+-]/, '')
  if (/^0(?:x[\da-f]+|o[0-7]+|b[01]+)$/i.test(value)) return true
  if (!/j$/i.test(value)) return decimal.test(value)
  const parts = value.slice(0, -1).split(/(?<!E)[+-]/i)
  return (
    parts.length <= 2 &&
    decimal.test(parts[0]) &&
    (parts.length === 1 || !parts[1] || decimal.test(parts[1]))
  )
}

export function classify(value: unknown, stack: unknown): number {
  const word = String(value)
  if (word === 'True' || word === 'False') return terms.Boolean
  if (word === 'None') return terms.None
  if (numeric(word)) return terms.Number
  const state = stack as Stack
  if (state.canShift(terms.DefName)) return terms.DefName
  if (!state.canShift(terms.Operator)) return -1
  if (definitions.has(word)) return terms.DefKeyword
  return special.has(word) ? terms.SpecialKeyword : terms.Operator
}

function openString(input: InputStream) {
  const next = () => input.next
  if (next() === HASH && input.peek(1) === OPEN) {
    input.advance(2)
    let delimiter = ''
    while (next() !== OPEN) {
      if (next() < 0 || next() === CLOSE) return
      delimiter += String.fromCharCode(next())
      input.advance()
    }
    input.advance()
    return { end: ']' + delimiter + ']', formatted: /^f(?:-|$)/.test(delimiter) }
  }
  let prefix = ''
  while (prefix.length < 2 && 'brft'.includes(String.fromCharCode(input.peek(prefix.length)))) {
    prefix += String.fromCharCode(input.peek(prefix.length))
  }
  if (
    input.peek(prefix.length) !== QUOTE ||
    (prefix.length === 2 && !/^(?:r[bft]|[bft]r)$/.test(prefix))
  )
    return
  input.advance(prefix.length + 1)
  return { end: '"', formatted: /[ft]/.test(prefix) }
}

export const strings: ExternalTokenizer = new ExternalTokenizer((input) => {
  const first = openString(input)
  if (!first) return
  const frames: Array<typeof first | { depth: number; started: boolean }> = [first]
  const next = () => input.next
  while (next() >= 0) {
    const frame = frames[frames.length - 1]
    const c = next()
    if ('depth' in frame) {
      if (c === SEMICOLON) {
        while (next() >= 0 && next() !== LF && next() !== CR) input.advance()
        continue
      }
      if (!frame.started && /[ \t\n\r\v\f]/.test(String.fromCharCode(c))) {
        input.advance()
        continue
      }
      if (frame.depth === 0 && frame.started && c === COLON) {
        frames[frames.length - 1] = { end: '}', formatted: true }
        input.advance()
        continue
      }
      frame.started = true
      const nested = openString(input)
      if (nested) {
        frames.push(nested)
        continue
      }
      if (c === LEFT_BRACE || c === LEFT_PAREN || c === OPEN) frame.depth++
      if (c === RIGHT_BRACE && frame.depth === 0) frames.pop()
      else if (c === RIGHT_BRACE || c === RIGHT_PAREN || c === CLOSE) frame.depth--
      input.advance()
      continue
    }
    input.advance()
    if (c === BACKSLASH && frame.end === '"' && next() >= 0) {
      input.advance()
    } else if (c === frame.end.charCodeAt(0)) {
      let i = 1
      while (i < frame.end.length && input.peek(i - 1) === frame.end.charCodeAt(i)) i++
      if (i === frame.end.length) {
        if (i > 1) input.advance(i - 1)
        frames.pop()
        if (frames.length === 0) {
          input.acceptToken(first.end === '"' ? terms.String : terms.BracketString)
          return
        }
      }
    } else if (frame.formatted && c === LEFT_BRACE) {
      if (next() === LEFT_BRACE) input.advance()
      else frames.push({ depth: 0, started: false })
    }
  }
})
