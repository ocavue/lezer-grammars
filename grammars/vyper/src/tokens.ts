import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SPACE, TAB, HASH, LF, CR } from './unicode.ts'

interface Level {
  parent: Level | null
  column: number
  hash: number
}

interface Layout {
  level: Level
  nesting: number
}

function indentation(input: InputStream) {
  let column = 0
  let offset = 0
  while (true) {
    const ch = input.peek(offset)
    if (ch === SPACE) column++
    else if (ch === TAB) column += 8 - (column % 8)
    else return { column, offset, ch }
    offset++
  }
}

export const context: ContextTracker<Layout> = new ContextTracker<Layout>({
  start: { level: { parent: null, column: 0, hash: 0 }, nesting: 0 },
  hash: ({ level, nesting }) => Math.imul(level.hash, 31) + nesting,
  shift(state, term, _stack, input) {
    const { level, nesting } = state
    if (term === terms.indent) {
      const { column } = indentation(input)
      if (column > level.column)
        return {
          level: { parent: level, column, hash: Math.imul(level.hash, 31) + column },
          nesting,
        }
    }
    if (term === terms.dedent && level.parent) return { level: level.parent, nesting }
    if (term === terms.lp || term === terms.ls || term === terms.lb)
      return { level, nesting: nesting + 1 }
    if (term === terms.rp || term === terms.rs || term === terms.rb)
      return { level, nesting: Math.max(0, nesting - 1) }
    return state
  },
})

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const { level, nesting } = stack.context as Layout
    if (input.next === -1) {
      if (stack.canShift(terms.eof)) input.acceptToken(terms.eof)
      else if (level.parent) input.acceptToken(terms.dedent)
      return
    }
    if (nesting) {
      if (input.next === LF || input.next === CR) {
        input.advance()
        input.acceptToken(terms.softBreak)
      }
      return
    }
    const prev = input.peek(-1)
    if (prev !== LF && prev !== CR) return
    const { column, offset, ch } = indentation(input)
    if (ch === HASH || ch === LF || ch === CR || ch === -1) return
    if (column < level.column) input.acceptToken(terms.dedent)
    else if (column > level.column && stack.canShift(terms.indent)) {
      input.advance(offset)
      input.acceptToken(terms.indent)
    }
  },
  { contextual: true },
)
