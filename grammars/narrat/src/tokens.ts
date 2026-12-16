import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SPACE, TAB, LF, CR, SLASH } from './unicode.ts'

type Levels = readonly number[]

function width(input: InputStream) {
  let size = 0
  while (input.peek(size) === SPACE || input.peek(size) === TAB) size++
  return size
}

export const indentation: ContextTracker<Levels> = new ContextTracker<Levels>({
  start: [0],
  shift(levels, term, _stack, input) {
    if (term === terms.indent) return [...levels, width(input)]
    if (term === terms.dedent && levels.length > 1) return levels.slice(0, -1)
    return levels
  },
  hash(levels) {
    return levels.reduce((hash, level) => Math.imul(hash, 31) + level, 0)
  },
  reuse(levels) {
    return levels
  },
})

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === -1 && stack.canShift(terms.eof)) {
      input.acceptToken(terms.eof)
      return
    }
    if (input.next !== -1 && input.peek(-1) !== LF) return
    const size = width(input)
    const next = input.peek(size)
    if (next === LF || next === CR || (next === SLASH && input.peek(size + 1) === SLASH)) return
    const levels = stack.context as Levels
    const current = levels.at(-1) ?? 0
    if ((next === -1 || size < current) && levels.length > 1 && stack.canShift(terms.dedent)) {
      input.acceptToken(terms.dedent)
    } else if (size > current && next !== -1 && stack.canShift(terms.indent)) {
      input.advance(size)
      input.acceptToken(terms.indent)
    }
  },
  { contextual: true },
)
