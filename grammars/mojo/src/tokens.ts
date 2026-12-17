import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CARET, EQUALS, LF, TAB, SPACE, HASH, CR, BACKSLASH } from './unicode.ts'

interface Level {
  parent: Level | null
  width: number
  hash: number
  nested: boolean
}

function spaces(input: InputStream) {
  let count = 0
  while (input.peek(count) === SPACE || input.peek(count) === TAB) count++
  return count
}

export const layout: ContextTracker<Level> = new ContextTracker<Level>({
  start: { parent: null, width: 0, hash: 1, nested: false },
  hash: (level) => level.hash * 0x10000,
  reduce(level, term) {
    return term === terms.Block ? (level.parent ?? level) : level
  },
  shift(level, term, _stack, input) {
    switch (term) {
      case terms.indent:
      case terms.openParen:
      case terms.openSquare:
      case terms.openBrace: {
        const nested = term !== terms.indent
        const width = nested ? 0 : spaces(input)
        return {
          parent: level,
          width,
          nested,
          hash: Math.imul(level.hash, 16777619) ^ (nested ? term : -width),
        }
      }
      case terms.closeParen:
      case terms.closeSquare:
      case terms.closeBrace:
        return level.nested ? (level.parent ?? level) : level
    }
    return level
  },
})

export const lines: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const level = stack.context as Level
    if (input.next === -1) {
      if (stack.canShift(terms.endOfFile)) input.acceptToken(terms.endOfFile)
      else if (level.parent && !level.nested && stack.canShift(terms.dedent))
        input.acceptToken(terms.dedent)
      return
    }
    if (level.nested) {
      if (input.next === LF) {
        input.advance()
        input.acceptToken(terms.softBreak)
      }
      return
    }
    if (input.peek(-1) !== LF) return
    const width = spaces(input)
    const next = input.peek(width)
    if (next === LF || next === CR || next === HASH || next === -1) return
    if (width === level.width && width > 0 && stack.canShift(terms.aligned)) {
      let word = ''
      for (let i = width; i < width + 8; i++) {
        const char = String.fromCharCode(input.peek(i))
        if (!/\w/u.test(char)) break
        word += char
      }
      if (['else', 'elif', 'except', 'finally'].includes(word)) return
      input.advance(width)
      input.acceptToken(terms.aligned)
      return
    }
    if (width < level.width && stack.canShift(terms.dedent)) input.acceptToken(terms.dedent)
    else if (width > level.width && stack.canShift(terms.indent)) {
      input.advance(width)
      input.acceptToken(terms.indent)
    }
  },
  { contextual: true },
)

export const xor: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== CARET || input.peek(1) === EQUALS) return
    let offset = 1
    const nested = (stack.context as Level).nested
    while (true) {
      const next = input.peek(offset)
      if (next === SPACE || next === TAB || (nested && (next === LF || next === CR))) {
        offset++
      } else if (nested && next === HASH) {
        while (input.peek(offset) !== LF && input.peek(offset) !== -1) offset++
      } else if (
        next === BACKSLASH &&
        input.peek(offset + 1) === CR &&
        input.peek(offset + 2) === LF
      ) {
        offset += 3
      } else if (next === BACKSLASH && input.peek(offset + 1) === LF) {
        offset += 2
      } else break
    }
    const after = input.peek(offset)
    if (after < 0) return
    const char = String.fromCharCode(after)
    if (/[\w"']/u.test(char) || (offset > 1 && '([{-+~'.includes(char))) {
      input.advance()
      input.acceptToken(terms.Xor)
    }
  },
  { contextual: true },
)
