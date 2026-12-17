import { trackNesting, type Nesting } from '@lezer-grammars/nesting'
import type { ContextTracker } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

export const nesting: ContextTracker<Nesting> = trackNesting({
  openers: [
    '(',
    '[',
    '{',
    '$(',
    terms.stringStart,
    'begin',
    'for',
    'function',
    'if',
    'switch',
    'while',
  ],
  closers: [')', ']', '}', 'end', terms.stringEnd],
})
