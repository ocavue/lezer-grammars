import { trackNesting, type Nesting } from '@lezer-grammars/nesting'
import type { ContextTracker } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

export const nesting: ContextTracker<Nesting> = trackNesting({
  openers: [
    '(',
    '[',
    '{',
    '$(',
    'baremodule',
    'begin',
    'do',
    'for',
    'function',
    'if',
    'let',
    'macro',
    'module',
    'quote',
    'struct',
    'try',
    'type',
    'while',
  ],
  closers: [')', ']', '}', terms.endKeyword],
})
