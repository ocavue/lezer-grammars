import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CARRIAGE_RETURN, HASH, NEWLINE, SPACE, TAB } from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isLineEnd(char: number): boolean {
  return char === NEWLINE || char === CARRIAGE_RETURN || char === -1
}

function isBlank(char: number): boolean {
  return char === SPACE || char === TAB
}

function lineLength(input: InputStream, offset: number): number {
  let length = 0
  while (!isLineEnd(peek(input, offset + length))) length++
  return length
}

function nextLine(input: InputStream, offset: number): number {
  let i = offset + lineLength(input, offset)
  if (peek(input, i) === CARRIAGE_RETURN) i++
  if (peek(input, i) === NEWLINE) i++
  return i
}

function hasText(input: InputStream, offset: number, length: number): boolean {
  for (let i = 0; i < length; i++) {
    if (!isBlank(peek(input, offset + i))) return true
  }
  return false
}

export const headerValue: ExternalTokenizer = new ExternalTokenizer(
  (input: InputStream, stack: Stack) => {
    if (!stack.canShift(terms.HeaderValue)) return
    const first = peek(input, 0)
    if (isLineEnd(first) || isBlank(first)) return
    let end = lineLength(input, 0)
    while (true) {
      const start = nextLine(input, end)
      if (start === end || !isBlank(peek(input, start))) break
      const length = lineLength(input, start)
      if (!hasText(input, start, length)) break
      end = start + length
    }
    input.acceptToken(terms.HeaderValue, end)
  },
  { contextual: true },
)

function isSeparator(input: InputStream, offset: number): boolean {
  return (
    peek(input, offset) === HASH &&
    peek(input, offset + 1) === HASH &&
    peek(input, offset + 2) === HASH
  )
}

export const body: ExternalTokenizer = new ExternalTokenizer(
  (input: InputStream, stack: Stack) => {
    if (!stack.canShift(terms.Body)) return
    if (isLineEnd(peek(input, 0)) || isSeparator(input, 0)) return
    let end = 0
    for (let start = 0; peek(input, start) !== -1 && !isSeparator(input, start);) {
      const length = lineLength(input, start)
      if (hasText(input, start, length)) end = start + length
      start = nextLine(input, start)
    }
    if (end > 0) input.acceptToken(terms.Body, end)
  },
  { contextual: true },
)

export const separator: ExternalTokenizer = new ExternalTokenizer(
  (input: InputStream, stack: Stack) => {
    if (!stack.canShift(terms.Separator) || !isSeparator(input, 0)) return
    const before = peek(input, -1)
    if (before !== NEWLINE && before !== -1) return
    input.acceptToken(terms.Separator, lineLength(input, 0))
  },
  { contextual: true },
)

function readLine(input: InputStream, length: number): string {
  let text = ''
  for (let i = 0; i < length; i++) text += String.fromCharCode(peek(input, i))
  return text
}

export const requestTarget: ExternalTokenizer = new ExternalTokenizer(
  (input: InputStream, stack: Stack) => {
    if (!stack.canShift(terms.RequestTarget)) return
    const first = peek(input, 0)
    if (isLineEnd(first) || isBlank(first)) return
    const line = readLine(input, lineLength(input, 0)).trimEnd()
    const version = /[ \t]+HTTP\/\d+(?:\.\d+)?$/.exec(line)
    input.acceptToken(terms.RequestTarget, version ? version.index : line.length)
  },
  { contextual: true },
)
