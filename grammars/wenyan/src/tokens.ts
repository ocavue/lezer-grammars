import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  COMMENT_BOUNDARIES,
  COMMENT_KEYWORDS,
  SEPARATORS,
  OPEN,
  CLOSE,
  DOUBLE_OPEN,
  DOUBLE_CLOSE,
} from './unicode.ts'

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

const keywords = new Map<number, string[]>()
for (const word of COMMENT_KEYWORDS.split(' ')) {
  const first = word.charCodeAt(0)
  const words = keywords.get(first) ?? []
  words.push(word)
  keywords.set(first, words)
}

function atBoundary(input: InputStream): boolean {
  if (COMMENT_BOUNDARIES.includes(String.fromCharCode(input.next))) return true
  const words = keywords.get(input.next)
  if (!words) return false
  nextWord: for (const word of words) {
    for (let i = 1; i < word.length; i++) {
      if (input.peek(i) !== word.charCodeAt(i)) continue nextWord
    }
    return true
  }
  return false
}

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (SEPARATORS.includes(String.fromCharCode(input.next))) return
  const start = input.pos
  let end = start
  while (input.next >= 0 && !atBoundary(input)) {
    const char = String.fromCharCode(input.next)
    input.advance()
    if (char.trim()) end = input.pos
  }
  if (end > start) input.acceptTokenTo(terms.CommentText, end)
})
