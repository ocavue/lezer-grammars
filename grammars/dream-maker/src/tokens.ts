import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SLASH, STAR, AT, BRACE, QUOTE, PAREN, CLOSE, LF, CR } from './unicode.ts'

const keywords = new Map<string, number>()
for (const word of ['var', 'proc', 'verb', 'const', 'static', 'global', 'tmp'])
  keywords.set(word, terms.DeclarationKeyword)
for (const word of [
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'break',
  'continue',
  'return',
  'goto',
  'spawn',
  'set',
  'try',
  'catch',
  'throw',
])
  keywords.set(word, terms.ControlKeyword)
for (const word of ['del', 'in', 'as', 'to', 'step']) keywords.set(word, terms.OperatorKeyword)
for (const word of ['src', 'usr', 'world', 'args']) keywords.set(word, terms.Self)
keywords.set('null', terms.Null)
keywords.set('new', terms.NewKeyword)

export function keyword(value: unknown, _stack: unknown): number {
  return typeof value === 'string' ? (keywords.get(value) ?? -1) : -1
}

function comment(input: InputStream) {
  input.advance(2)
  let depth = 1
  while (input.next >= 0) {
    const ch = input.next
    const next = input.advance()
    if (ch === SLASH && next === SLASH) {
      while (!lineEnd(input.next)) input.advance()
    } else if (ch === SLASH && next === STAR) {
      depth++
      input.advance()
    } else if (ch === STAR && next === SLASH) {
      input.advance()
      if (--depth === 0) {
        input.acceptToken(terms.BlockComment)
        return
      }
    }
  }
}

function lineEnd(ch: number) {
  return ch < 0 || ch === LF || ch === CR
}

function raw(input: InputStream) {
  const delimiter = input.advance()
  if (lineEnd(delimiter)) return
  let end = String.fromCharCode(delimiter)
  let multiline = false
  if (delimiter === PAREN) {
    end = ''
    for (let ch = input.advance(); ch !== CLOSE; ch = input.advance()) {
      if (lineEnd(ch)) return
      end += String.fromCharCode(ch)
    }
    if (!end) return
    multiline = true
  } else if (delimiter === BRACE && input.peek(1) === QUOTE) {
    input.advance()
    end = '"}'
    multiline = true
  }
  input.advance()
  let tail = ''
  while (input.next >= 0 && (multiline || !lineEnd(input.next))) {
    tail += String.fromCharCode(input.next)
    input.advance()
    if (tail.endsWith(end)) {
      input.acceptToken(terms.RawString)
      return
    }
    if (tail.length >= end.length * 2) tail = tail.slice(-end.length)
  }
}

export const scan: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === SLASH && input.peek(1) === STAR) comment(input)
  else if (input.next === AT) raw(input)
})
