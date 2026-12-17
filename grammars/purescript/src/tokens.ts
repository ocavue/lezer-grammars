import type { InputStream } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CR, LF, SPACE, TAB, DASH, ELSE, OPEN_PAREN, OPEN_BRACE } from './unicode.ts'

function indentationWidth(input: InputStream): number {
  let offset = 1
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  return offset - 1
}

function atLineStart(input: InputStream): boolean {
  let offset = -1
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset--
  return input.peek(offset) === LF || input.peek(offset) === CR
}

function startsWithElse(input: InputStream, offset: number): boolean {
  for (let i = 0; i < ELSE.length; i++) {
    if (input.peek(offset + i) !== ELSE.charCodeAt(i)) return false
  }
  const end = input.peek(offset + ELSE.length)
  return end === SPACE || end === TAB || end === LF || end === CR
}

interface Layout {
  column: number
  depth: number
}

export const indentation: ContextTracker<Layout> = new ContextTracker<Layout>({
  start: { column: 0, depth: 0 },
  shift(context, term, _stack, input) {
    if (term === terms.headerBreak) return { column: indentationWidth(input), depth: 0 }
    if (term === terms.openParen || term === terms.openBracket || term === terms.openBrace)
      return { ...context, depth: context.depth + 1 }
    if (term === terms.closeParen || term === terms.closeBracket || term === terms.closeBrace)
      return { ...context, depth: context.depth - 1 }
    return context
  },
  hash: ({ column, depth }) => column * 65537 + depth,
})

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (
      input.next === DASH &&
      input.peek(1) === DASH &&
      atLineStart(input) &&
      stack.canShift(terms.bodyComment)
    ) {
      let end = 2
      while (input.peek(end) >= 0 && input.peek(end) !== LF && input.peek(end) !== CR) end++
      input.acceptToken(terms.bodyComment, end)
      return
    }
    if (input.next !== LF && input.next !== CR) return
    const { column, depth } = stack.context as Layout
    const indent = indentationWidth(input)
    const next = input.peek(indent + 1)
    if (depth > 0 || next === LF || next === CR || next === OPEN_PAREN) {
      input.acceptToken(terms.continued, 1)
    } else if (
      (next === DASH || next === OPEN_BRACE) &&
      input.peek(indent + 2) === DASH &&
      (indent > column || stack.canShift(terms.headerBreak) || stack.canShift(terms.chainBreak))
    ) {
      input.acceptToken(terms.continued, 1)
    } else if (stack.canShift(terms.headerBreak)) {
      input.acceptToken(terms.headerBreak, 1)
    } else if (
      indent === column &&
      startsWithElse(input, indent + 1) &&
      stack.canShift(terms.chainBreak)
    ) {
      input.acceptToken(terms.chainBreak, 1)
    } else {
      input.acceptToken(indent > column ? terms.continued : terms.separator, 1)
    }
  },
  { contextual: true },
)
