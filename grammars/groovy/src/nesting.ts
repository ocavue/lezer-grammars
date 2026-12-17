import { trackNesting, type Nesting } from '@lezer-grammars/nesting'
import type { ContextTracker } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

export const nesting: ContextTracker<Nesting> = trackNesting({
  openers: ['(', '[', '{', '?[', '${'],
  closers: [')', ']', '}'],
  recovery: true,
  emptyTokens: [
    terms.cmdStart,
    terms.paramsMark,
    terms.typeMark,
    terms.declMark,
    terms.chainMark,
    terms.lambdaMark,
  ],
})
