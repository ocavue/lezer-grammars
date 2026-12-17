import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SPACE, TAB, HASH, LF, CR, COLON, EQUAL } from './unicode.ts'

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
  hash: ({ level, nesting }) => (Math.imul(level.hash, 31) + nesting) * 0x10000,
  shift(state, term, _stack, input) {
    const { level, nesting } = state
    if (term === terms.newline && nesting) return { level, nesting: 0 }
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

function startsDeclaration(input: InputStream, offset: number) {
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  if (!/[a-z_]/i.test(String.fromCharCode(input.peek(offset)))) return false
  do {
    offset++
  } while (/\w/.test(String.fromCharCode(input.peek(offset))))
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  return input.peek(offset) === COLON && input.peek(offset + 1) !== EQUAL
}

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const { level, nesting } = stack.context as Layout
    if (input.next === -1) {
      if (stack.canShift(terms.eof)) input.acceptToken(terms.eof)
      else if (level.parent) input.acceptToken(terms.dedent)
      return
    }
    if (input.next === LF || input.next === CR) {
      const width = input.next === CR && input.peek(1) === LF ? 2 : 1
      const recover =
        nesting > 0 &&
        startsDeclaration(input, width) &&
        (stack.canShift(terms.rs) || stack.canShift(terms.newline))
      input.advance(width)
      input.acceptToken(nesting && !recover ? terms.softBreak : terms.newline)
      return
    }
    if (nesting) return
    const prev = input.peek(-1)
    if (prev !== LF && prev !== CR) return
    const { column, offset, ch } = indentation(input)
    if (ch === HASH || ch === LF || ch === CR || ch === -1) return
    if (column < level.column && stack.canShift(terms.dedent)) input.acceptToken(terms.dedent)
    else if (column > level.column && stack.canShift(terms.indent)) {
      input.advance(offset)
      input.acceptToken(terms.indent)
    }
  },
  { contextual: true },
)
