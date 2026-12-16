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
  UPPERCASE_A,
  UPPERCASE_Z,
} from './unicode.ts'

function isWordChar(code: number): boolean {
  return (
    (code >= UPPERCASE_A && code <= UPPERCASE_Z) || (code >= LOWERCASE_A && code <= LOWERCASE_Z)
  )
}

export const base: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  while (true) {
    const next = input.next
    if (next < 0) break
    if (next === BRACE_OPEN) {
      const after = input.peek(1)
      if (after === BRACE_OPEN) {
        if (input.pos > start) break
        input.acceptToken(terms.interpolationStart, 2)
        return
      } else if (after === HASH) {
        if (input.pos > start) break
        input.acceptToken(terms.commentTagStart, 2)
        return
      } else if (after === PERCENT) {
        if (input.pos > start) break
        let scan = 2
        let size = 2
        while (true) {
          const ch = input.peek(scan)
          if (ch === SPACE || ch === NEWLINE) {
            ++scan
          } else if (ch === HASH) {
            ++scan
            while (true) {
              const comment = input.peek(scan)
              if (comment < 0 || comment === NEWLINE) break
              scan++
            }
          } else if (ch === DASH && size === 2) {
            size = ++scan
          } else {
            input.acceptToken(terms.tagStart, size)
            return
          }
        }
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
        let scan = 2
        for (; ; scan++) {
          const ch = input.peek(scan)
          if (ch !== SPACE && ch !== NEWLINE) break
        }
        let word = ''
        for (; ; scan++) {
          const ch = input.peek(scan)
          if (!isWordChar(ch)) break
          word += String.fromCharCode(ch)
        }
        if (word === endTag) {
          if (input.pos > start) break
          input.acceptToken(tagStart, 2)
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

export const raw: ExternalTokenizer = rawTokenizer('endraw', terms.rawText, terms.endrawTagStart)
