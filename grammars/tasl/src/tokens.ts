import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { NEWLINE, SPACE, TAB } from './unicode.ts'

export const declarationBoundary: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!stack.canShift(terms.boundary)) return
    let offset = -1
    while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset--
    if (input.peek(offset) === NEWLINE) input.acceptToken(terms.boundary)
  },
  { contextual: true },
)
