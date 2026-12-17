import { trackNesting, type Nesting } from '@lezer-grammars/nesting'
import type { ContextTracker } from '@lezer/lr'

export const nesting: ContextTracker<Nesting> = trackNesting({
  openers: ['(', '[', '{', 'begin', 'case', 'fun', 'if', 'maybe', 'receive', 'try'],
  closers: [')', ']', '}', 'end'],
})
