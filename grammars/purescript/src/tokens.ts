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
  OPEN_BRACKET,
  CLOSE_BRACKET,
  CLOSE_PAREN,
  COLON,
  ANNOTATION,
  QUOTE,
  APOSTROPHE,
  BACKSLASH,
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

function opensGroup(code: number): boolean {
  return code === OPEN_PAREN || code === OPEN_BRACE || code === OPEN_BRACKET
}

function closesGroup(code: number): boolean {
  return code === CLOSE_PAREN || code === CLOSE_BRACE || code === CLOSE_BRACKET
}

const controlWords = new Set([
  'let',
  'in',
  'where',
  'do',
  'ado',
  'case',
  'of',
  'if',
  'then',
  'else',
])

function skipLiteralOrComment(input: InputStream, cursor: number): number {
  if (startsComment(input, cursor)) return skipComment(input, cursor)
  const next = input.peek(cursor)
  if (next === QUOTE) return skipString(input, cursor)
  if (next === APOSTROPHE && input.peek(cursor + 2) === APOSTROPHE) return cursor + 2
  return cursor
}

function bindingOperator(input: InputStream, offset: number): number {
  if (!/[\p{Ll}_]/u.test(String.fromCharCode(input.peek(offset)))) return -1
  let name = ''
  while (/[\p{L}\p{N}_']/u.test(String.fromCharCode(input.peek(offset)))) {
    name += String.fromCharCode(input.peek(offset++))
  }
  if (controlWords.has(name)) return -1

  offset = skipSpaces(input, offset)
  const first = input.peek(offset)
  if (first === ANNOTATION || (first === COLON && input.peek(offset + 1) === COLON)) return offset

  let depth = 0
  for (let cursor = offset; ; cursor++) {
    const end = skipLiteralOrComment(input, cursor)
    if (end !== cursor) {
      cursor = end
      continue
    }
    const next = input.peek(cursor)
    if (next < 0 || next === LF || next === CR) return -1
    if (opensGroup(next)) {
      depth++
    } else if (closesGroup(next)) {
      if (depth === 0) return -1
      depth--
    } else if (depth === 0) {
      if (next === EQUALS) {
        return /[!#$%&*+./:<=>?@\\^|~-]/u.test(String.fromCharCode(input.peek(cursor + 1)))
          ? -1
          : cursor
      }
      if (next === COMMA || /[!#$%&*+/:<>?\\^|~]/u.test(String.fromCharCode(next))) return -1
    }
  }
}

function skipString(input: InputStream, start: number): number {
  const raw = input.peek(start + 1) === QUOTE && input.peek(start + 2) === QUOTE
  let cursor = start + (raw ? 3 : 1)
  while (input.peek(cursor) >= 0) {
    const next = input.peek(cursor)
    if (next === QUOTE) {
      if (!raw) return cursor
      if (input.peek(cursor + 1) === QUOTE && input.peek(cursor + 2) === QUOTE) return cursor + 2
    }
    if (!raw && (next === LF || next === CR)) return cursor - 1
    cursor += !raw && next === BACKSLASH && input.peek(cursor + 1) >= 0 ? 2 : 1
  }
  return cursor - 1
}

function skipComment(input: InputStream, start: number): number {
  const block = input.peek(start) === OPEN_BRACE
  let cursor = start + 2
  while (input.peek(cursor) >= 0) {
    const next = input.peek(cursor)
    if (!block && (next === LF || next === CR)) break
    if (block && next === DASH && input.peek(cursor + 1) === CLOSE_BRACE) return cursor + 1
    cursor++
  }
  return cursor - 1
}

function startsDeclaration(input: InputStream, offset: number, column: number): boolean {
  let cursor = bindingOperator(input, offset)
  if (cursor < 0) return false
  let depth = 0
  while (true) {
    cursor++
    const end = skipLiteralOrComment(input, cursor)
    if (end !== cursor) {
      cursor = end
      continue
    }
    const next = input.peek(cursor)
    if (next < 0) return true
    if (next === LF || next === CR) {
      const start = skipSpaces(input, cursor + 1)
      if (start - cursor - 1 <= column && bindingOperator(input, start) >= 0) return depth === 0
      cursor = start - 1
    } else if (opensGroup(next)) {
      depth++
    } else if (closesGroup(next)) {
      if (depth === 0) return false
      depth--
    } else if (next === COMMA && depth === 0) {
      return false
    }
  }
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
    if (term === terms.separator && context.depth !== 0) return { ...context, depth: 0 }
    if (term === terms.openParen || term === terms.openBracket || term === terms.openBrace)
      return { ...context, depth: context.depth + 1 }
    if (term === terms.closeParen || term === terms.closeBracket || term === terms.closeBrace)
      return { ...context, depth: context.depth - 1 }
    return context
  },
  hash: ({ column, depth }) => (column * 65537 + depth) * 0x10000,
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
      const recover = indent <= column && startsDeclaration(input, offset, column)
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
