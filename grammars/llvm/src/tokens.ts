import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LF, CR, SPACE, TAB, PERCENT, AT, QUOTE, EQUALS } from './unicode.ts'

function startsStatement(input: InputStream): boolean {
  let offset = 0
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  const prefix = input.peek(offset)
  if (prefix !== PERCENT && prefix !== AT) {
    let word = ''
    while (/[a-z_]/.test(String.fromCharCode(input.peek(offset)))) {
      word += String.fromCharCode(input.peek(offset++))
    }
    return /^(?:call|tail|musttail|notail|store|fence|ret|br|switch|indirectbr|invoke|callbr|resume|unreachable|catchret|cleanupret)$/.test(
      word,
    )
  }
  offset++
  if (input.peek(offset) === QUOTE) {
    offset++
    while (input.peek(offset) !== QUOTE) {
      const code = input.peek(offset)
      if (code < 0 || code === LF || code === CR) return false
      offset++
    }
    offset++
  } else {
    while (/[\w.$-]/.test(String.fromCharCode(input.peek(offset)))) offset++
  }
  while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
  return input.peek(offset) === EQUALS
}

export const lineBreak: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== LF && input.next !== CR) return
    if (!stack.canShift(terms.continuation)) return
    if (input.next === CR && input.peek(1) === LF) input.advance()
    input.advance()
    if (!startsStatement(input)) input.acceptToken(terms.continuation)
  },
  { contextual: true },
)
