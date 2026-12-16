import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AT,
  LF,
  CR,
  SPACE,
  TAB,
  HASH,
  BANG,
  QUOTE,
  SEMICOLON,
  TILDE,
  BACKSLASH,
  BAR,
  COLON,
  BOM,
} from './unicode.ts'

const controls = new Set([
  'repeat',
  'forever',
  'if',
  'ifelse',
  'for',
  'foreach',
  'while',
  'until',
  'stop',
  'output',
  'op',
  'catch',
  'throw',
  'run',
])

function lineBreak(c: number): boolean {
  return c === LF || c === CR
}

function space(c: number): boolean {
  return c === SPACE || c === TAB || c === BOM
}

function afterCharacter(input: InputStream, pos: number): number {
  return pos + (input.peek(pos) === CR && input.peek(pos + 1) === LF ? 2 : 1)
}

function commentEnd(input: InputStream, pos: number): number {
  while (input.peek(pos) >= 0 && !lineBreak(input.peek(pos))) pos++
  return pos
}

function endsLine(input: InputStream, pos: number): boolean {
  while (space(input.peek(pos))) pos++
  if (input.peek(pos) === SEMICOLON) {
    pos = commentEnd(input, pos)
    if (input.peek(pos - 1) === TILDE && lineBreak(input.peek(pos))) return false
  }
  return input.peek(pos) < 0 || lineBreak(input.peek(pos))
}

function endLine(input: InputStream, pos: number): boolean {
  while (space(input.peek(pos))) pos++
  return (
    String.fromCharCode(input.peek(pos), input.peek(pos + 1), input.peek(pos + 2)).toLowerCase() ===
      'end' && endsLine(input, pos + 3)
  )
}

function startsLine(input: InputStream): boolean {
  let i = -1
  while (space(input.peek(i))) i--
  if (input.peek(i) < 0) return true
  if (!lineBreak(input.peek(i))) return false
  if (input.peek(i) === LF && input.peek(i - 1) === CR) i--
  let j = i - 1
  const tilde = input.peek(j) === TILDE
  if (tilde) j--
  const start = j
  while (input.peek(j) === BACKSLASH) j--
  return ((start - j) % 2 === 0) !== tilde
}

function barEnd(input: InputStream, pos: number): number {
  while (input.peek(pos) >= 0) {
    const c = input.peek(pos)
    if (c === BAR) return pos + 1
    if (c === BACKSLASH && input.peek(pos + 1) >= 0) {
      pos = afterCharacter(input, pos + 1)
    } else if (lineBreak(c)) {
      const explicit = input.peek(pos - 1) === TILDE
      pos = afterCharacter(input, pos)
      if (!explicit && endLine(input, pos)) return -1
    } else pos++
  }
  return -1
}

const numeric = /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i

export const words: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = input.next
    if (first < 0 || space(first) || lineBreak(first)) return
    if (
      first === SEMICOLON ||
      (first === HASH && input.peek(1) === BANG && (input.pos === 0 || lineBreak(input.peek(-1))))
    ) {
      let end = commentEnd(input, 0)
      if (input.peek(end - 1) === TILDE && lineBreak(input.peek(end))) end--
      input.advance(end)
      input.acceptToken(terms.Comment)
      return
    }
    if (first === TILDE && lineBreak(input.peek(1))) return
    const fragment = stack.canShift(terms.tail)
    const quoted = fragment || first === QUOTE
    const data = stack.canShift(terms.DataWord)
    const origin = first === AT && stack.canShift(terms.Origin)
    let pos = quoted && !fragment ? 1 : 0
    let value = ''
    let joined = false
    let paren = false
    while (input.peek(pos) >= 0) {
      const c = input.peek(pos)
      const char = String.fromCharCode(c)
      if (space(c) || lineBreak(c) || '[]{}'.includes(char)) break
      if (c === SEMICOLON) {
        if (quoted) {
          const end = commentEnd(input, pos)
          const next = input.peek(afterCharacter(input, end))
          joined =
            input.peek(end - 1) === TILDE &&
            lineBreak(input.peek(end)) &&
            next >= 0 &&
            !/[\s;()[\]{}]/.test(String.fromCharCode(next))
        }
        break
      }
      if (c === BAR) {
        const end = barEnd(input, pos + 1)
        if (end < 0) break
        pos = end
        value += '|'
        continue
      }
      if (c === BACKSLASH) {
        if (input.peek(pos + 1) < 0) break
        pos = afterCharacter(input, pos + 1)
        value += '\\'
        continue
      }
      if (c === TILDE && lineBreak(input.peek(pos + 1))) {
        pos = afterCharacter(input, pos + 1)
        continue
      }
      if ('()'.includes(char)) {
        if (!data || quoted) break
        paren = true
      }
      if (!quoted && '+-*/=<>'.includes(char)) {
        const exponent =
          '+-'.includes(char) && /e$/i.test(value) && numeric.test(value.slice(0, -1))
        const negativeOrigin = origin && value === '@' && char === '-'
        if (!(exponent || negativeOrigin) || !/\d/.test(String.fromCharCode(input.peek(pos + 1))))
          break
      }
      value += char
      pos++
    }
    if (!pos) return
    let type = terms.word
    if (fragment) type = joined ? terms.more : terms.tail
    else if (quoted) type = joined ? terms.joined : terms.quoted
    else if (first === COLON) type = terms.VariableName
    else if (paren) type = terms.DataWord
    else if (numeric.test(value)) type = terms.Number
    else if (origin && /^@-?\d+$/.test(value)) type = terms.Origin
    else {
      const name = value.toLowerCase()
      if (name === 'end' && pos === 3 && startsLine(input) && endsLine(input, pos)) {
        if (stack.canShift(terms.missing)) {
          input.acceptToken(terms.missing)
          return
        }
        type = terms.End
      } else if (name === 'to' || name === '.macro') type = terms.To
      else if (controls.has(name)) type = terms.Control
    }
    input.advance(pos)
    input.acceptToken(type)
  },
  { contextual: true },
)
