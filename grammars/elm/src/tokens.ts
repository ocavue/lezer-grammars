import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  SPACE,
  TAB,
  LF,
  CR,
  DASH,
  DOT,
  OPEN,
  CLOSE,
  BRACKET,
  END_BRACKET,
  PIPE,
  PAREN,
  COMMA,
  I,
  T,
  E,
  O,
} from './unicode.ts'

function trivia(input: InputStream) {
  const c = input.next
  return (
    c === SPACE ||
    c === TAB ||
    c === LF ||
    c === CR ||
    ((c === OPEN || c === DASH) && input.peek(1) === DASH)
  )
}

interface Block {
  depth: number
  column: number
  parent: Block | null
  hash: number
}

export const indentation: ContextTracker<Block> = new ContextTracker<Block>({
  start: { depth: 0, column: 0, parent: null, hash: 0 },
  shift(block, term, _stack, input) {
    if (term === terms.openParen || term === terms.openBracket || term === terms.openBrace)
      return { ...block, depth: block.depth + 1 }
    if (term === terms.closeParen || term === terms.closeBracket || term === terms.closeBrace)
      return { ...block, depth: block.depth - 1 }
    if (term === terms.endBlock) return block.parent ?? block
    if (term !== terms.startBlock) return block
    let column = 0
    while (input.peek(-column - 1) >= 0 && input.peek(-column - 1) !== LF) column++
    return {
      depth: block.depth,
      column,
      parent: block,
      hash: (block.hash * 31 + column + 1) % 2147483647,
    }
  },
  hash: (block) => (block.hash * 127 + block.depth) * 0x10000,
})

export const opening: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    if (input.next >= 0 && !trivia(input)) input.acceptToken(terms.startBlock)
  },
  { contextual: true },
)

function endsBlock(input: InputStream) {
  const prefix = String.fromCharCode(
    input.next,
    input.peek(1),
    input.peek(2),
    input.peek(3),
    input.peek(4),
  )
  return /^(?:in|then|else|of)(?![\p{L}\p{N}_])/u.test(prefix)
}

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (trivia(input)) return
    const block = stack.context as Block
    const c = input.next
    let column = 0
    while (input.peek(-column - 1) === SPACE || input.peek(-column - 1) === TAB) column++
    const newline = input.peek(-column - 1) === LF
    if (
      block.parent &&
      (c < 0 ||
        c === PAREN ||
        c === END_BRACKET ||
        c === CLOSE ||
        c === COMMA ||
        ((c === I || c === E || c === T || c === O) && endsBlock(input)) ||
        (newline && column < block.column)) &&
      stack.canShift(terms.endBlock)
    ) {
      input.acceptToken(terms.endBlock)
    } else if (c >= 0 && newline && column === block.column && stack.canShift(terms.separator))
      input.acceptToken(terms.separator)
  },
  { contextual: true },
)

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === OPEN && input.peek(1) === DASH) {
    input.advance(2)
    let depth = 1
    while (depth && input.peek(0) >= 0) {
      const c = input.peek(0)
      input.advance()
      if (c === OPEN && input.peek(0) === DASH) {
        depth++
        input.advance()
      } else if (c === DASH && input.peek(0) === CLOSE) {
        depth--
        input.advance()
      }
    }
    input.acceptToken(terms.BlockComment)
  } else if (
    input.next === BRACKET &&
    input.peek(5) === PIPE &&
    String.fromCharCode(input.peek(1), input.peek(2), input.peek(3), input.peek(4)) === 'glsl'
  ) {
    input.advance(6)
    while (input.peek(0) >= 0) {
      if (input.peek(0) === PIPE && input.peek(1) === END_BRACKET) {
        input.advance(2)
        break
      }
      input.advance()
    }
    input.acceptToken(terms.Shader)
  }
})

export const adjacency: ExternalTokenizer = new ExternalTokenizer((input) => {
  const c = input.next
  if (c !== DASH && c !== DOT) return
  const before = input.peek(-1)
  const separated =
    before === SPACE ||
    before === LF ||
    before === TAB ||
    before === CR ||
    (before === CLOSE && input.peek(-2) === DASH)
  if (c === DOT) {
    if (!separated) input.acceptToken(terms.attachedDot, 1)
    return
  }
  if (!separated) return
  const after = input.peek(1)
  if (
    after > SPACE &&
    after !== DASH &&
    after !== PAREN &&
    !(after === OPEN && input.peek(2) === DASH)
  ) {
    input.acceptToken(terms.negative, 1)
  }
})
