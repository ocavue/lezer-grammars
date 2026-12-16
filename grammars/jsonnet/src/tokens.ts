import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { PIPE, LF, TAB, SPACE, MINUS, CR } from './unicode.ts'

export const blockString: ExternalTokenizer = new ExternalTokenizer((input) => {
  const delimiter = () => input.next === PIPE && input.peek(1) === PIPE && input.peek(2) === PIPE
  const indent = () => {
    let length = 0
    while (input.next === SPACE || input.next === TAB) {
      length++
      input.advance()
    }
    return length
  }
  if (!delimiter()) return
  input.advance(3)
  if (input.next === MINUS) input.advance()
  indent()
  if (input.peek(0) === CR) input.advance()
  if (input.peek(0) !== LF) return
  let width = 0
  while (input.advance() !== -1) {
    const n = indent()
    if (n === 0 && input.peek(0) === LF) continue
    if (width === 0) width = n
    if (n < width || !width) {
      if (delimiter()) {
        input.advance(3)
        input.acceptToken(terms.BlockString)
      }
      return
    }
    while (input.peek(0) !== LF && input.peek(0) !== -1) input.advance()
  }
})

export const objectDepth: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term) {
    return term === terms.openBrace ? depth + 1 : depth
  },
  reduce(depth, term) {
    return term === terms.Object ? depth - 1 : depth
  },
  hash: (depth) => depth,
})
