import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

export const nesting: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term) {
    if (term === terms.openBrace || term === terms.openBracket || term === terms.openParen)
      return depth + 1
    if (term === terms.closeBrace || term === terms.closeBracket || term === terms.closeParen)
      return depth - 1
    return depth
  },
  hash: (depth) => depth * 0x10000,
})

export const traitBoundaries: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!stack.canShift(terms.traitBoundary)) return
    const char = (offset: number) => String.fromCharCode(input.peek(offset))
    let end = 0
    while (/[A-Z]/i.test(char(end))) end++
    if (end === 0) return

    let name = end
    while (/[ \t]/.test(char(name))) name++
    if (name > end && /[A-Z_]/i.test(char(name))) input.acceptToken(terms.traitBoundary)
  },
  { contextual: true },
)
