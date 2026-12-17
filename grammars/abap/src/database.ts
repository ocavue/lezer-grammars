import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { nextCode } from './tokens.ts'
import { SPACE, TAB, CR, LF, DASH, QUOTE, SINGLE, SLASH, STAR, PERIOD } from './unicode.ts'

export const database: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = input.next
    if (first < 0 || !stack.canShift(terms.DatabaseEnd)) return
    if (first === QUOTE && stack.canShift(terms.HeaderComment)) {
      let i = -1
      while ([SPACE, TAB].includes(input.peek(i))) i--
      if (input.peek(i) === PERIOD) {
        while (input.next >= 0 && ![LF, CR].includes(input.next)) input.advance()
        input.acceptToken(terms.HeaderComment)
        return
      }
    }
    if (
      (first === DASH && input.peek(1) === DASH) ||
      (first === STAR && [LF, CR].includes(input.peek(-1)))
    ) {
      while (input.next >= 0 && ![LF, CR].includes(input.next)) input.advance()
      input.acceptToken(terms.DatabaseComment)
    } else if (first === SLASH && input.peek(1) === STAR) {
      input.advance(2)
      while (input.next >= 0) {
        if (input.next === STAR && input.peek(1) === SLASH) {
          input.advance(2)
          break
        }
        input.advance()
      }
      input.acceptToken(terms.DatabaseComment)
    } else if (first === SINGLE || first === QUOTE) {
      input.advance()
      while (input.next >= 0) {
        const c = input.next
        input.advance()
        if (c === first) {
          if (input.next !== first) break
          input.advance()
        }
      }
      input.acceptToken(terms.DatabaseString)
    } else if (!/\s/.test(String.fromCharCode(first))) {
      let word = ''
      while (/[\w$]/.test(String.fromCharCode(input.next))) {
        word += String.fromCharCode(input.next)
        input.advance()
      }
      if (!word) {
        input.advance()
        input.acceptToken(terms.DatabaseOperator)
        return
      }
      if (word.toUpperCase() === 'ENDMETHOD' && input.peek(nextCode(input)) === PERIOD) {
        input.acceptToken(terms.DatabaseEnd)
        return
      }
      input.acceptToken(/^\d+$/.test(word) ? terms.DatabaseNumber : terms.DatabaseName)
    }
  },
  { contextual: true },
)
