import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SLASH, STAR, LF, CR, SPACE, TAB, OPEN_PAREN, CLOSE_PAREN, CLOSE_BRACE } from './unicode.ts'

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== SLASH || input.peek(1) !== STAR) return
  input.advance(2)
  let depth = 1
  while (depth && input.peek(0) >= 0) {
    const a = input.advance()
    if (a === STAR && input.peek(-1) === SLASH) {
      depth++
      input.advance()
    } else if (a === SLASH && input.peek(-1) === STAR) {
      depth--
      input.advance()
    }
  }
  input.acceptToken(terms.BlockComment)
})

export const nesting: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term) {
    if (term === terms.blockStart || term === terms.openParen) return depth + 1
    if (term === terms.closeParen) return depth - 1
    return depth
  },
  reduce(depth, term) {
    return term === terms.Block || term === terms.MatchExpression || term === terms.InferredMap
      ? depth - 1
      : depth
  },
  hash: (depth) => depth * 0x10000,
})

export const arrayBoundary: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== LF && input.next !== CR) return
  if (!/[\w"'`)\]}]/.test(String.fromCharCode(input.peek(-1)))) return
  let offset = 1
  if (input.next === CR && input.peek(offset) === LF) offset++
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  if (!/[a-z_]/.test(String.fromCharCode(input.peek(offset)))) return
  offset++
  while (/\w/.test(String.fromCharCode(input.peek(offset)))) offset++
  if (input.peek(offset) !== OPEN_PAREN) return
  for (let end = offset + 1; ; end++) {
    const code = input.peek(end)
    if (code < 0 || code === LF || code === CR) return
    if (code !== CLOSE_PAREN) continue
    let next = end + 1
    while (/\s/.test(String.fromCharCode(input.peek(next)))) next++
    if (input.peek(next) === CLOSE_BRACE || input.peek(next) < 0) {
      input.acceptToken(terms.arrayBreak, 1)
    }
    return
  }
})
