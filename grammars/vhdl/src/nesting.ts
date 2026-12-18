import { trackNesting, type Nesting } from '@lezer-grammars/nesting'
import type { ContextTracker } from '@lezer/lr'

export const nesting: ContextTracker<Nesting> = trackNesting({
  openers: [
    '(',
    '[',
    'entity',
    'architecture',
    'package',
    'configuration',
    'context',
    'function',
    'procedure',
    'process',
    'block',
    'if',
    'case',
    'loop',
    'while',
    'for',
    'component',
    'record',
    'protected',
    'units',
  ],
  closers: [')', ']', 'end'],
})
