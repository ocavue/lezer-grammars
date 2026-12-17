import { trackNesting, type Nesting } from '@lezer-grammars/nesting'
import type { ContextTracker } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

export const nesting: ContextTracker<Nesting> = trackNesting({
  openers: [
    '(',
    '{',
    'addhandler',
    'class',
    'do',
    'enum',
    'event',
    'for',
    'function',
    'get',
    'if',
    'interface',
    'module',
    'namespace',
    'operator',
    'property',
    'raiseevent',
    'removehandler',
    'select',
    'set',
    'structure',
    'sub',
    'synclock',
    'try',
    'using',
    'while',
    'with',
  ],
  closers: [')', '}', 'loop', 'next', terms.endKw, terms.wendKw],
})
