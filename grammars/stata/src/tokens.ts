import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { PAREN_OPEN, DOT, STAR, SLASH, LF, CR, SPACE, TAB, SEMICOLON, BOM } from './unicode.ts'

function lineEnd(c: number) {
  return c < 0 || c === LF || c === CR
}

export const special: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = input.next
    if (first === PAREN_OPEN && stack.canShift(terms.beforeParen)) {
      const previous = input.peek(-1)
      if (previous !== SPACE && previous !== TAB) input.acceptToken(terms.beforeParen)
      return
    }
    if (first === DOT && /[\w)]/iu.test(String.fromCharCode(input.peek(-1)))) {
      const trailing =
        stack.canShift(terms.decimalEnd) && !/[a-z_]/iu.test(String.fromCharCode(input.peek(1)))
      input.acceptToken(trailing ? terms.decimalEnd : terms.Dot, 1)
      return
    }
    if (first === STAR) {
      const semi = stack.canShift(terms.semiStar)
      if (!semi && !stack.canShift(terms.StarComment)) return
      while (input.next >= 0 && (semi ? input.next !== SEMICOLON : !lineEnd(input.next)))
        input.advance()
      input.acceptToken(semi ? terms.semiStar : terms.StarComment)
      return
    }
    if (first !== SLASH) return
    if (input.peek(1) === STAR) {
      input.advance(2)
      let depth = 1
      while (input.next >= 0) {
        const c = input.next
        input.advance()
        if (c === STAR && input.next === SLASH) {
          input.advance()
          if (--depth === 0) break
        } else if (c === SLASH && input.next === STAR) {
          input.advance()
          depth++
        }
      }
      input.acceptToken(terms.BlockComment)
      return
    }
    const prev = input.peek(-1)
    if (
      input.peek(1) !== SLASH ||
      !(lineEnd(prev) || prev === SPACE || prev === TAB || prev === BOM)
    )
      return
    const continued = input.peek(2) === SLASH
    while (!lineEnd(input.next)) input.advance()
    if (continued) {
      if (input.next === CR) input.advance()
      if (input.next === LF) input.advance()
    }
    input.acceptToken(continued ? terms.Continuation : terms.Comment)
  },
  { contextual: true },
)

export const ends: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    if (lineEnd(input.next)) input.acceptToken(terms.implicitEnd)
  },
  { contextual: true },
)
