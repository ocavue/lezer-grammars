import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  OPEN,
  CLOSE,
  LESS,
  SLASH,
  STAR,
  BACKSLASH,
  SINGLE,
  DOUBLE,
  BACKTICK,
  LF,
  CR,
  SPACE,
  TAB,
  EQUALS,
  PAREN,
  COMMA,
  BRACKET,
  BRACKET_CLOSE,
} from './unicode.ts'

function space(c: number) {
  return c === SPACE || c === TAB || c === LF || c === CR
}

function matches(input: InputStream, tag: string) {
  for (let i = 1; i < tag.length; i++) if (input.peek(i) !== tag.charCodeAt(i)) return false
  return true
}

function quoted(input: InputStream, quote: number) {
  input.advance()
  let inSet = false
  while (input.next >= 0) {
    const c = input.next
    if (quote !== BACKTICK && (c === LF || c === CR)) return
    input.advance()
    if (c === BACKSLASH) {
      if (input.peek(0) >= 0) input.advance()
    } else if (c === quote && !inSet) return
    else if (quote === SLASH) {
      if (c === BRACKET) inSet = true
      if (c === BRACKET_CLOSE) inSet = false
    }
  }
}

export const script: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  let previous = EQUALS
  while (input.next >= 0) {
    const c = input.next
    if (c === LESS && matches(input, OPEN)) {
      if (input.pos === start) return input.acceptToken(terms.StartTag, 1)
      break
    }
    if (c === SLASH && input.peek(1) === SLASH) {
      while (input.peek(0) >= 0 && input.peek(0) !== LF && input.peek(0) !== CR) input.advance()
      continue
    }
    if (c === SLASH && input.peek(1) === STAR) {
      input.advance(2)
      while (input.peek(0) >= 0 && !(input.peek(0) === STAR && input.peek(1) === SLASH))
        input.advance()
      if (input.peek(0) >= 0) input.advance(2)
      continue
    }
    if (
      c === SINGLE ||
      c === DOUBLE ||
      c === BACKTICK ||
      (c === SLASH &&
        (previous === EQUALS || previous === PAREN || previous === COMMA || previous === BRACKET))
    )
      quoted(input, c)
    else input.advance()
    if (!space(c)) previous = c
  }
  if (input.pos > start) input.acceptToken(terms.Script)
})

export const body: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  while (input.next >= 0 && !(input.next === LESS && matches(input, CLOSE))) input.advance()
  if (input.pos > start) input.acceptToken(terms.Body)
})
