import { ExternalTokenizer } from '@lezer/lr'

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

export const prefixes: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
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
        c === SPACE ||
        (c >= TAB && c <= CR) ||
        c === SEMICOLON ||
        (c === BRACKET && !stack.canShift(terms.closeText)) ||
        (c === BACKSLASH &&
          (input.peek(4) === LF || (input.peek(4) === CR && input.peek(5) === LF)))
      )
        return
      input.advance(3)
      input.acceptToken(terms.Expansion)
    }
  },
  { contextual: true },
)
