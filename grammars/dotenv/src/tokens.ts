import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  BACKTICK,
  BYTE_ORDER_MARK,
  CARRIAGE_RETURN,
  DOUBLE_QUOTE,
  EXPORT,
  HASH,
  NEWLINE,
  SINGLE_QUOTE,
  SPACE,
  TAB,
} from './unicode.ts'

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || char === BYTE_ORDER_MARK
}

function isLineEnd(char: number): boolean {
  return char < 0 || char === NEWLINE || char === CARRIAGE_RETURN
}

function isQuote(char: number): boolean {
  return char === DOUBLE_QUOTE || char === SINGLE_QUOTE || char === BACKTICK
}

function isKeyChar(char: number): boolean {
  return /[\w.-]/.test(String.fromCharCode(char))
}

function hasClosedQuote(input: InputStream): boolean {
  const quote = input.next
  let offset = 1
  while (true) {
    const char = input.peek(offset)
    if (char < 0) return false
    if (char === BACKSLASH && input.peek(offset + 1) === quote) {
      offset += 2
    } else if (char === quote) {
      break
    } else {
      offset++
    }
  }
  offset++
  while (isSpace(input.peek(offset))) offset++
  const after = input.peek(offset)
  return isLineEnd(after) || after === HASH
}

export const exportTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (!stack.canShift(terms.Export)) return
  for (let i = 0; i < EXPORT.length; i++) {
    if (input.peek(i) !== EXPORT.charCodeAt(i)) return
  }
  let offset = EXPORT.length
  if (!isSpace(input.peek(offset))) return
  while (isSpace(input.peek(offset))) offset++
  if (isKeyChar(input.peek(offset))) input.acceptToken(terms.Export, EXPORT.length)
})

export const valueTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const first = input.next
  if (isSpace(first) || isLineEnd(first) || first === HASH) return
  if (!stack.canShift(terms.UnquotedValue)) return
  if (isQuote(first) && hasClosedQuote(input)) return
  let end = 0
  for (let offset = 0; ; offset++) {
    const char = input.peek(offset)
    if (isLineEnd(char) || char === HASH) break
    if (!isSpace(char)) end = offset + 1
  }
  input.acceptToken(terms.UnquotedValue, end)
})
