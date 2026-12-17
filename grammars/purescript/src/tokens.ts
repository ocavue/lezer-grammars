import type { InputStream } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  CR,
  LF,
  SPACE,
  TAB,
  DASH,
  ELSE,
  OPEN_PAREN,
  OPEN_BRACE,
  COMMA,
  EQUALS,
  CLOSE_BRACE,
} from './unicode.ts'

function lineBreakWidth(input: InputStream): number {
  return input.next === CR && input.peek(1) === LF ? 2 : 1
}

function skipSpaces(input: InputStream, offset: number): number {
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  return offset
}

function atLineStart(input: InputStream): boolean {
  let offset = -1
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset--
  return input.peek(offset) === LF || input.peek(offset) === CR
}

function startsComment(input: InputStream, offset: number): boolean {
  const first = input.peek(offset)
  return (first === DASH || first === OPEN_BRACE) && input.peek(offset + 1) === DASH
}

function startsWithElse(input: InputStream, offset: number): boolean {
  for (let i = 0; i < ELSE.length; i++) {
    if (input.peek(offset + i) !== ELSE.charCodeAt(i)) return false
  }
  const end = input.peek(offset + ELSE.length)
  return (
    end === SPACE ||
    end === TAB ||
    end === LF ||
    end === CR ||
    startsComment(input, offset + ELSE.length)
  )
}

function startsBinding(input: InputStream, offset: number): boolean {
  if (!/[\p{Ll}_]/u.test(String.fromCharCode(input.peek(offset)))) return false
  while (/[\p{L}\p{N}_']/u.test(String.fromCharCode(input.peek(offset)))) offset++
  offset = skipSpaces(input, offset)
  if (
    input.peek(offset) !== EQUALS ||
    /[!#$%&*+./:<=>?@\\^|~-]/u.test(String.fromCharCode(input.peek(offset + 1)))
  ) {
    return false
  }

  let before = -1
  while (input.peek(before) === SPACE || input.peek(before) === TAB) before--
  if (input.peek(before) !== OPEN_BRACE && input.peek(before) !== COMMA) return true

  return !continuesRecord(input, offset + 1)
}

function continuesRecord(input: InputStream, offset: number): boolean {
  let next = input.peek(offset)
  while (next >= 0 && next !== LF && next !== CR) {
    if (next === COMMA || next === CLOSE_BRACE) return true
    next = input.peek(++offset)
  }
  while (next === SPACE || next === TAB || next === CR || next === LF) next = input.peek(++offset)
  return next === COMMA || next === CLOSE_BRACE
}

interface Layout {
  column: number
  depth: number
}

export const indentation: ContextTracker<Layout> = new ContextTracker<Layout>({
  start: { column: 0, depth: 0 },
  shift(context, term, _stack, input) {
    if (term === terms.headerBreak) {
      const width = lineBreakWidth(input)
      return { column: skipSpaces(input, width) - width, depth: 0 }
    }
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
    const width = lineBreakWidth(input)
    const offset = skipSpaces(input, width)
    const indent = offset - width
    const next = input.peek(offset)
    if (depth > 0) {
      const recover = indent <= column && startsBinding(input, offset)
      input.acceptToken(recover ? terms.separator : terms.continued, width)
    } else if (next === LF || next === CR || next === OPEN_PAREN) {
      input.acceptToken(terms.continued, width)
    } else if (
      startsComment(input, offset) &&
      (indent > column || stack.canShift(terms.headerBreak) || stack.canShift(terms.chainBreak))
    ) {
      input.acceptToken(terms.continued, width)
    } else if (stack.canShift(terms.headerBreak)) {
      input.acceptToken(terms.headerBreak, width)
    } else if (
      indent === column &&
      startsWithElse(input, offset) &&
      stack.canShift(terms.chainBreak)
    ) {
      input.acceptToken(terms.chainBreak, width)
    } else {
      input.acceptToken(indent > column ? terms.continued : terms.separator, width)
    }
  },
  { contextual: true },
)
