import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { PIPE, LF, TAB, SPACE, MINUS, CR } from './unicode.ts'

export const blockText: ExternalTokenizer = new ExternalTokenizer((input) => {
  const delimiter = () => input.next === PIPE && input.peek(1) === PIPE && input.peek(2) === PIPE
  const indent = () => {
    let length = 0
    while (input.next === SPACE || input.next === TAB) {
      length++
      input.advance()
    }
    return length
  }
  if (input.peek(0) === MINUS) input.advance()
  indent()
  if (input.peek(0) === CR) input.advance()
  if (input.peek(0) !== LF) return
  input.advance()
  let width = 0
  while (input.next !== -1) {
    const n = indent()
    if (n === 0 && input.peek(0) === LF) {
      input.advance()
      continue
    }
    if (width === 0) width = n
    if (width === 0) return
    if (n < width) {
      if (delimiter()) input.acceptToken(terms.blockContent)
      return
    }
    while (input.peek(0) !== LF && input.peek(0) !== -1) input.advance()
    input.advance()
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
  hash: (depth) => depth * 0x10000,
})
