import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  SEMICOLON,
  LESS,
  EQUALS,
  BOM,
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

interface Context {
  frame: Frame | null
  boundary: boolean
}

function resume(state: Context) {
  return state.boundary ? { frame: state.frame, boundary: false } : state
}

export const context: ContextTracker<Context> = new ContextTracker<Context>({
  start: { frame: null, boundary: false },
  hash: ({ frame, boundary }) => ((frame?.hash ?? 0) * 2 + Number(boundary)) * 0x10000,
  shift(state, term, _stack, input) {
    const { frame } = state
    if (term === terms.StringStart) {
      const d = delimiter(input)
      if (d)
        return {
          boundary: false,
          frame: {
            ...d,
            parent: frame,
            hash: ((frame?.hash ?? 0) * 31 + d.hashes * 4 + d.width) % 2147483647,
          },
        }
    }
    if (term === terms.StringEnd) return { boundary: false, frame: frame?.parent ?? null }
    if (input.next === LF || input.next === CR || input.next === SEMICOLON)
      return { frame, boundary: true }
    if (
      input.next === SPACE ||
      input.next === TAB ||
      input.next === BOM ||
      term === terms.Comment ||
      term === terms.BlockComment
    )
      return state
    return resume(state)
  },
  reuse(state, node) {
    if (node.type.id === terms.BlockComment || node.type.id === terms.Comment) return state
    return resume(state)
  },
})

function startsProperty(input: InputStream, offset: number) {
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  if (input.peek(offset) !== LF && input.peek(offset) !== CR) return false
  while (/[ \t\r\n]/.test(String.fromCharCode(input.peek(offset)))) offset++
  const start = offset
  while (input.peek(offset) >= 0 && /[\w$]/.test(String.fromCharCode(input.peek(offset)))) offset++
  if (offset === start) return false
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  return input.peek(offset) === EQUALS && input.peek(offset + 1) !== EQUALS
}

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
    const { frame } = stack.context as Context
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
        if (frame.width === 1 && startsProperty(input, size + 1)) return
        input.acceptToken(terms.InterpolationStart, size + 1)
        return
      }
      let end = size + 1
      if (next === U && input.peek(end) === LEFT) {
        const start = ++end
        let point = 0
        while (/[a-f0-9]/i.test(String.fromCharCode(input.peek(end)))) {
          point = point * 16 + Number.parseInt(String.fromCharCode(input.peek(end)), 16)
          if (point > 0x10ffff) return
          end++
        }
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
    if ((stack.context as Context).boundary) {
      if (input.next === LESS && input.peek(1) !== EQUALS && stack.canShift(terms.comparisonOpen))
        input.acceptToken(terms.comparisonOpen, 1)
      return
    }
    const term =
      input.next === OPEN
        ? terms.callOpen
        : input.next === BRACKET
          ? terms.subscript
          : input.next === MINUS && input.peek(1) !== GREATER
            ? terms.subtract
            : null
    if (!term || !stack.canShift(term)) return
    input.acceptToken(term, 1)
  },
  { contextual: true },
)
