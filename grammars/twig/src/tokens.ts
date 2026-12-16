// Ported from https://code.haverbeke.berlin/codemirror/lang-jinja/src/commit/e317d9b9da2ab0e04ad8f181348870ca44c18e1c/src/tokens.ts#L1-L88

import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BRACE_OPEN,
  DASH,
  HASH,
  LOWERCASE_A,
  LOWERCASE_Z,
  NEWLINE,
  PERCENT,
  SPACE,
  TAB,
  TILDE,
  UPPERCASE_A,
  UPPERCASE_Z,
} from './unicode.ts'

function isWordChar(code: number): boolean {
  return (
    (code >= UPPERCASE_A && code <= UPPERCASE_Z) || (code >= LOWERCASE_A && code <= LOWERCASE_Z)
  )
}

function isTrim(code: number): boolean {
  return code === DASH || code === TILDE
}

function isSpace(code: number): boolean {
  return code === SPACE || code === TAB || code === NEWLINE
}

export const base: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  while (true) {
    const next = input.next
    if (next < 0) break
    if (next === BRACE_OPEN) {
      const after = input.peek(1)
      const token =
        after === BRACE_OPEN
          ? terms.interpolationStart
          : after === HASH
            ? terms.commentTagStart
            : after === PERCENT
              ? terms.tagStart
              : -1
      if (token >= 0) {
        if (input.pos > start) break
        input.acceptToken(token, isTrim(input.peek(2)) ? 3 : 2)
        return
      }
    }
    input.advance()
    if (next === NEWLINE) break
  }
  if (input.pos > start) input.acceptToken(terms.text)
})

function rawTokenizer(endTag: string, text: number, tagStart: number): ExternalTokenizer {
  return new ExternalTokenizer((input) => {
    const start = input.pos
    while (true) {
      const next = input.next
      if (next === BRACE_OPEN && input.peek(1) === PERCENT) {
        const size = isTrim(input.peek(2)) ? 3 : 2
        let scan = size
        while (isSpace(input.peek(scan))) scan++
        let word = ''
        for (; ; scan++) {
          const ch = input.peek(scan)
          if (!isWordChar(ch)) break
          word += String.fromCharCode(ch)
        }
        if (word === endTag) {
          if (input.pos > start) break
          input.acceptToken(tagStart, size)
          break
        }
      } else if (next < 0) {
        break
      }
      input.advance()
      if (next === NEWLINE) break
    }
    if (input.pos > start) input.acceptToken(text)
  })
}

export const raw: ExternalTokenizer = rawTokenizer(
  'endverbatim',
  terms.rawText,
  terms.endrawTagStart,
)
