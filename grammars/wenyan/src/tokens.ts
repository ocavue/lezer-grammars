import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { OPEN, CLOSE, DOUBLE_OPEN, DOUBLE_CLOSE } from './unicode.ts'

const unclosed = new WeakMap<InputStream, Set<number>>()

export const quotes: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== OPEN && input.next !== DOUBLE_OPEN) return
  if (unclosed.get(input)?.has(input.pos)) return
  const ends: { pos: number; close: number }[] = []
  while (input.next >= 0) {
    const c: number = input.next
    if (c === DOUBLE_OPEN) {
      ends.push({ pos: input.pos, close: DOUBLE_CLOSE })
    } else if (c === OPEN && input.peek(1) === OPEN) {
      ends.push({ pos: input.pos, close: CLOSE })
      input.advance()
    } else if (ends.length === 0) {
      return
    } else if (
      c === ends.at(-1)?.close &&
      (c === DOUBLE_CLOSE ||
        (input.peek(1) === CLOSE && (input.peek(2) !== CLOSE || input.peek(3) === CLOSE)))
    ) {
      if (c === CLOSE) input.advance()
      ends.pop()
      if (ends.length === 0) {
        input.advance()
        input.acceptToken(terms.String)
        return
      }
    }
    input.advance()
  }
  const positions = unclosed.get(input) ?? new Set<number>()
  for (const end of ends) positions.add(end.pos)
  unclosed.set(input, positions)
})
