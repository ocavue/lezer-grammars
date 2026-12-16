import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { ARROW, BACKSLASH, CHEVRON, GREATER, NEWLINE, SPACE } from './unicode.ts'

const PREFIX = String.raw`\[[^\]]*\]|[\w.-]+@[\w.-]+(?::[^\s$#%>]*)?(?: [^\s$#%>]+)?|[\w.-]+:[^\s$#%>]*(?: [^\s$#%>]+)?`
const PROMPT = new RegExp(`^(?:(?:${PREFIX}) ?)?[$#%>${ARROW}${CHEVRON}](?: |$)`)

function char(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function lineLength(input: InputStream, offset: number): number {
  let length = 0
  while (true) {
    const next = char(input, offset + length)
    if (next < 0 || next === NEWLINE) return length
    length++
  }
}

function peekLine(input: InputStream): string {
  let text = ''
  for (let i = 0; ; i++) {
    const next = char(input, i)
    if (next < 0 || next === NEWLINE) return text
    text += String.fromCharCode(next)
  }
}

function endsWithEscape(input: InputStream, end: number, start: number): boolean {
  let count = 0
  while (end - count > start && char(input, end - count - 1) === BACKSLASH) count++
  return count % 2 === 1
}

function startsContinuation(input: InputStream, offset: number): boolean {
  if (char(input, offset) !== GREATER) return false
  const next = char(input, offset + 1)
  return next === SPACE || next === NEWLINE || next < 0
}

function commandLength(input: InputStream): number {
  let end = lineLength(input, 0)
  while (
    endsWithEscape(input, end, 0) &&
    char(input, end) === NEWLINE &&
    !startsContinuation(input, end + 1)
  ) {
    end += 1 + lineLength(input, end + 1)
  }
  return end
}

export const lineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.Command)) {
      const length = commandLength(input)
      if (length > 0) input.acceptToken(terms.Command, length)
      return
    }
    if (!stack.canShift(terms.Prompt)) return
    const length = lineLength(input, 0)
    if (length === 0) return
    const line = peekLine(input)
    const prompt = PROMPT.exec(line)
    if (prompt) input.acceptToken(terms.Prompt, prompt[0].length)
    else input.acceptToken(terms.Output, length)
  },
  { contextual: true },
)

export const breakTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== NEWLINE) return
    const term =
      stack.canShift(terms.continuation) && startsContinuation(input, 1)
        ? terms.continuation
        : terms.newline
    input.acceptToken(term, 1)
  },
  { contextual: true },
)
