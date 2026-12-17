import { ContextTracker } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

export const depth: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(level, term) {
    return term === terms.blockStart ? level + 1 : level
  },
  reduce(level, term) {
    return term === terms.Block ? level - 1 : level
  },
  hash: (level) => level * 0x10000,
})
