import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  HASH,
  OPEN,
  STAR,
  CLOSE,
  LF,
  BACKSLASH,
  SEMICOLON,
  BRACKET,
  SPACE,
  TAB,
  CR,
} from './unicode.ts'

function isSpace(c: number): boolean {
  return c === SPACE || (c >= TAB && c <= CR && c !== LF)
}

function continuation(input: InputStream, offset: number): number {
  if (input.peek(offset) !== BACKSLASH) return 0
  const next = input.peek(offset + 1)
  if (next === LF) return 2
  return next === CR && input.peek(offset + 2) === LF ? 3 : 0
}

export const prefixes: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if ((isSpace(input.next) || input.next === BACKSLASH) && stack.canShift(terms.betweenWords)) {
      let offset = 0
      while (true) {
        const size = isSpace(input.peek(offset)) ? 1 : continuation(input, offset)
        if (!size) break
        offset += size
      }
      const c = input.peek(offset)
      if (
        offset > 0 &&
        c >= 0 &&
        c !== LF &&
        c !== SEMICOLON &&
        !(c === BRACKET && stack.canShift(terms.CloseBracket))
      ) {
        input.acceptToken(terms.betweenWords)
      }
      return
    }
    if (input.next === HASH && stack.canShift(terms.Comment)) {
      let escaped = false
      for (let c = input.advance(); c >= 0; c = input.advance()) {
        if (c === LF && !escaped) break
        if (c !== CR) escaped = !escaped && c === BACKSLASH
      }
      input.acceptToken(terms.Comment)
    } else if (
      input.next === OPEN &&
      input.peek(1) === STAR &&
      input.peek(2) === CLOSE &&
      stack.canShift(terms.Expansion)
    ) {
      const c = input.peek(3)
      if (
        c < 0 ||
        isSpace(c) ||
        c === LF ||
        c === SEMICOLON ||
        (c === BRACKET && !stack.canShift(terms.closeText)) ||
        continuation(input, 3) > 0
      )
        return
      input.advance(3)
      input.acceptToken(terms.Expansion)
    }
  },
  { contextual: true },
)
