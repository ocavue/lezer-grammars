import { trackNesting, type Nesting } from '@lezer-grammars/nesting'
import type { ContextTracker } from '@lezer/lr'

export const nesting: ContextTracker<Nesting> = trackNesting({
  openers: ['(', '[', '{', 'class', 'def', 'do', 'for', 'if', 'try', 'while'],
  closers: [')', ']', '}', 'end'],
})
