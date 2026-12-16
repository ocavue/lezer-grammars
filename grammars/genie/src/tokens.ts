import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SPACE, TAB, LF, CR, SLASH, STAR, CONTINUATION_CHARS } from './unicode.ts'

function width(input: InputStream) {
  let size = 0
  while (input.peek(size) === SPACE || input.peek(size) === TAB) size++
  return size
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
      const size = width(input)
      if (size > level.size) return { size, parent: level, hash: Math.imul(level.hash, 31) + size }
    }
    return term === terms.dedent && level.parent ? level.parent : level
  },
  hash(level) {
    return level.hash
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
      let offset = length
      while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
      const next = input.peek(offset)
      if (next === LF || next === CR || CONTINUATION_CHARS.includes(String.fromCharCode(next))) {
        input.advance(length)
        input.acceptToken(terms.continuation)
        return
      }
    }
    const prev = input.peek(-1)
    if (input.next !== -1 && prev !== LF && prev !== CR && prev !== -1) return
    const size = width(input)
    const next = input.peek(size)
    if (next === LF || next === CR) return
    if (next === SLASH && (input.peek(size + 1) === SLASH || input.peek(size + 1) === STAR)) return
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
