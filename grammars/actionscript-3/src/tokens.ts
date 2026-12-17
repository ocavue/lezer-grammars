import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { GREATER, LESS, OPEN, CLOSE, LF, CR, SPACE, TAB } from './unicode.ts'

export const boundaries: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if ((input.next === LF || input.next === CR) && stack.canShift(terms.restrictedEnd)) {
      input.acceptToken(terms.restrictedEnd)
    } else if (input.next === GREATER && stack.canShift(terms.typeClose)) {
      input.acceptToken(terms.typeClose, 1)
    } else if (
      input.next >= 0 &&
      input.next !== LESS &&
      input.next !== OPEN &&
      stack.canShift(terms.XMLText)
    ) {
      do {
        input.advance()
      } while (input.next >= 0 && input.next !== LESS && input.next !== OPEN)
      input.acceptToken(terms.XMLText)
    }
  },
  { contextual: true },
)

export const semicolon: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.insertedSemi)) {
      let offset = -1
      while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset--
      if (
        input.next < 0 ||
        input.next === CLOSE ||
        input.peek(offset) === LF ||
        input.peek(offset) === CR
      )
        input.acceptToken(terms.insertedSemi)
    }
  },
  { contextual: true, fallback: true },
)
