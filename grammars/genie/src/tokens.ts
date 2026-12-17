import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SPACE, TAB, LF, CR, SLASH, STAR, CONTINUATION_CHARS } from './unicode.ts'

function skipSpaces(input: InputStream, size = 0) {
  while (input.peek(size) === SPACE || input.peek(size) === TAB) size++
  return size
}

function skipBlockComments(input: InputStream, offset: number) {
  while (input.peek(offset) === SLASH && input.peek(offset + 1) === STAR) {
    offset += 2
    while (input.peek(offset) !== STAR || input.peek(offset + 1) !== SLASH) {
      if (input.peek(offset) === -1) return offset
      offset++
    }
    offset = skipSpaces(input, offset + 2)
  }
  return offset
}

function commentOnly(input: InputStream, start: number) {
  const offset = skipBlockComments(input, start)
  const next = input.peek(offset)
  return (
    next === LF ||
    next === CR ||
    next === -1 ||
    (next === SLASH && input.peek(offset + 1) === SLASH)
  )
}

function continuesArgument(input: InputStream, start: number) {
  const offset = skipBlockComments(input, start)
  const next = input.peek(offset)
  if (next === LF || next === CR || CONTINUATION_CHARS.includes(String.fromCharCode(next)))
    return true
  const prefix = String.fromCharCode(
    next,
    input.peek(offset + 1),
    input.peek(offset + 2),
    input.peek(offset + 3),
  )
  return /^(?:and|or|not|is|isa|as|in)(?![\w\u{80}-\u{FEFE}])/u.test(prefix)
}

interface Level {
  size: number
  parent?: Level
  hash: number
}

export const indentation: ContextTracker<Level> = new ContextTracker<Level>({
  start: { size: 0, hash: 0 },
  shift(level, term, _stack, input) {
    if (term === terms.indent) {
      const size = skipSpaces(input)
      if (size > level.size) return { size, parent: level, hash: Math.imul(level.hash, 31) + size }
    }
    return term === terms.dedent && level.parent ? level.parent : level
  },
  hash(level) {
    return level.hash * 0x10000
  },
})

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === -1 && stack.canShift(terms.eof)) {
      input.acceptToken(terms.eof)
      return
    }
    if ((input.next === CR || input.next === LF) && stack.canShift(terms.continuation)) {
      const length = input.next === CR && input.peek(1) === LF ? 2 : 1
      if (continuesArgument(input, skipSpaces(input, length))) {
        input.advance(length)
        input.acceptToken(terms.continuation)
        return
      }
    }
    const prev = input.peek(-1)
    if (input.next !== -1 && prev !== LF && prev !== CR && prev !== -1) return
    const size = skipSpaces(input)
    const next = input.peek(size)
    if (next === LF || next === CR) return
    if (next === SLASH && commentOnly(input, size)) return
    const level = stack.context as Level
    if ((next === -1 || size < level.size) && stack.canShift(terms.dedent))
      input.acceptToken(terms.dedent)
    else if (next !== -1 && size > level.size && stack.canShift(terms.indent)) {
      input.advance(size)
      input.acceptToken(terms.indent)
    }
  },
  { contextual: true },
)
