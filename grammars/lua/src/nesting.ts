import { trackNesting, type Nesting } from '@lezer-grammars/nesting'
import type { ContextTracker } from '@lezer/lr'

export const nesting: ContextTracker<Nesting> = trackNesting({
  openers: ['(', '[', '{', 'do', 'for', 'function', 'if', 'repeat', 'while'],
  closers: [')', ']', '}', 'end', 'until'],
})
