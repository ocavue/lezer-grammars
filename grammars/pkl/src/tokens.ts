import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  SEMICOLON,
  MINUS,
  GREATER,
  BRACKET,
  SPACE,
  TAB,
  HASH,
  N,
  R,
  T,
  QUOTE,
  BACKSLASH,
  LF,
  CR,
  OPEN,
  U,
  LEFT,
  RIGHT,
} from './unicode.ts'

interface Frame {
  hashes: number
  width: number
  hash: number
  parent: Frame | null
}

function delimiter(input: InputStream) {
  let hashes = 0
  while (input.peek(hashes) === HASH) hashes++
  if (input.peek(hashes) !== QUOTE) return null
  const width = input.peek(hashes + 1) === QUOTE && input.peek(hashes + 2) === QUOTE ? 3 : 1
  return { hashes, width }
}

export const strings: ContextTracker<Frame | null> = new ContextTracker<Frame | null>({
  start: null,
  hash: (frame) => frame?.hash ?? 0,
  shift(frame, term, _stack, input) {
    if (term === terms.StringStart) {
      const d = delimiter(input)
      if (d)
        return {
          ...d,
          parent: frame,
          hash: ((frame?.hash ?? 0) * 31 + d.hashes * 4 + d.width) % 2147483647,
        }
    }
    if (term === terms.StringEnd) return frame?.parent ?? null
    return frame
  },
})

function marker(input: InputStream, frame: Frame) {
  const quote = input.next === QUOTE
  if (!quote && input.next !== BACKSLASH) return 0
  const width = quote ? frame.width : 1
  for (let i = 1; i < width; i++) if (input.peek(i) !== QUOTE) return 0
  for (let i = 0; i < frame.hashes; i++) if (input.peek(width + i) !== HASH) return 0
  return width + frame.hashes
}

const escapeLetters = new Set<number>([N, R, T])

export const stringTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const frame = stack.context as Frame | null
    if (!frame || !stack.canShift(terms.StringEnd)) {
      const d = delimiter(input)
      if (d) input.acceptToken(terms.StringStart, d.width + d.hashes)
      return
    }
    const size = marker(input, frame)
    if (size) {
      if (input.next === QUOTE) {
        input.acceptToken(terms.StringEnd, size)
        return
      }
      const next = input.peek(size)
      if (next === OPEN) {
        input.acceptToken(terms.InterpolationStart, size + 1)
        return
      }
      let end = size + 1
      if (next === U && input.peek(end) === LEFT) {
        const start = ++end
        while (/[a-f0-9]/i.test(String.fromCharCode(input.peek(end)))) end++
        if (end === start || input.peek(end) !== RIGHT) return
        end++
      } else if (next === CR || next === LF) {
        if (frame.width === 1) return
        if (next === CR && input.peek(end) === LF) end++
      } else if (next !== QUOTE && next !== BACKSLASH && !escapeLetters.has(next)) {
        return
      }
      input.acceptToken(terms.Escape, end)
      return
    }
    let count = 0
    while (input.next >= 0 && !marker(input, frame)) {
      const newline = input.next === CR || input.next === LF
      if (newline && frame.width === 1) break
      input.advance()
      count++
      if (newline) break
    }
    if (count) input.acceptToken(terms.StringContent)
  },
  { contextual: true },
)

export const continuation: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const term =
      input.next === OPEN
        ? terms.callOpen
        : input.next === BRACKET
          ? terms.subscript
          : input.next === MINUS && input.peek(1) !== GREATER
            ? terms.subtract
            : null
    if (!term || !stack.canShift(term)) return
    let i = -1
    while (input.peek(i) === SPACE || input.peek(i) === TAB) i--
    if (input.peek(i) !== SEMICOLON && input.peek(i) !== LF && input.peek(i) !== CR)
      input.acceptToken(term, 1)
  },
  { contextual: true },
)
