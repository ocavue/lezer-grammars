import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  SPACE,
  TAB,
  LF,
  CR,
  HASH,
  COMMA,
  CLOSE_PAREN,
  CLOSE_BRACE,
  CLOSE_SQUARE,
} from './unicode.ts'

interface Layout {
  columns: number[]
  depth: number
}

function width(input: InputStream) {
  let n = 0
  while (input.peek(n) === SPACE || input.peek(n) === TAB) n++
  return n
}

export const indentation: ContextTracker<Layout> = new ContextTracker<Layout>({
  start: { columns: [0], depth: 0 },
  shift(state, term, _stack, input) {
    const { columns, depth } = state
    switch (term) {
      case terms.openParen:
      case terms.openBrace:
      case terms.openSquare:
        return { columns, depth: depth + 1 }
      case terms.closeParen:
      case terms.closeBrace:
      case terms.closeSquare:
        return { columns, depth: Math.max(0, depth - 1) }
      case terms.indent: {
        const size = width(input)
        if (size > columns[columns.length - 1]) return { columns: [...columns, size], depth }
        break
      }
      case terms.dedent:
        if (columns.length > 1) return { columns: columns.slice(0, -1), depth }
    }
    return state
  },
  hash({ columns, depth }) {
    return columns.reduce((hash, n) => Math.imul(hash, 31) + n, depth + 1) * 0x10000
  },
})

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const { columns, depth } = stack.context as Layout
    if (input.next === -1) {
      if (stack.canShift(terms.eof)) input.acceptToken(terms.eof)
      else if (columns.length > 1 && stack.canShift(terms.dedent)) input.acceptToken(terms.dedent)
      return
    }
    if (depth) {
      if (input.next === LF || input.next === CR) {
        input.advance(input.next === CR && input.peek(1) === LF ? 2 : 1)
        if (stack.canShift(terms.lambdaBreak)) {
          const next = input.peek(width(input))
          if (![HASH, CR, LF, COMMA, CLOSE_PAREN, CLOSE_BRACE, CLOSE_SQUARE].includes(next)) {
            input.acceptToken(terms.lambdaBreak)
            return
          }
        }
        input.acceptToken(terms.softBreak)
      }
      return
    }
    const prev = input.peek(-1)
    if (prev !== LF && prev !== CR) return
    const size = width(input)
    const next = input.peek(size)
    if (next === HASH || next === LF || next === CR || next === -1) return
    const current = columns[columns.length - 1]
    if (size < current && stack.canShift(terms.dedent)) input.acceptToken(terms.dedent)
    if (size > current && stack.canShift(terms.indent)) {
      input.advance(size)
      input.acceptToken(terms.indent)
    }
  },
  { contextual: true },
)
