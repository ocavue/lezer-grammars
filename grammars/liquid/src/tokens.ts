// Ported from https://code.haverbeke.berlin/codemirror/lang-liquid/src/commit/2afa0e21101505fdf5f433c14c5f757f90115179/src/tokens.ts#L1-L102

import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BRACE_CLOSE,
  BRACE_OPEN,
  DASH,
  HASH,
  LOWERCASE_A,
  LOWERCASE_D,
  LOWERCASE_E,
  LOWERCASE_N,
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

function current(input: InputStream): number {
  return input.next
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
            const end =
              ch === LOWERCASE_E &&
              input.peek(scan + 1) === LOWERCASE_N &&
              input.peek(scan + 2) === LOWERCASE_D
            input.acceptToken(end ? terms.endTagStart : terms.tagStart, size)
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
        let size = 2
        for (; ; scan++) {
          const ch = input.peek(scan)
          if (ch === DASH && scan === 2) size++
          else if (ch !== SPACE && ch !== NEWLINE) break
        }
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

export const comment: ExternalTokenizer = rawTokenizer(
  'endcomment',
  terms.commentText,
  terms.endcommentTagStart,
)

export const raw: ExternalTokenizer = rawTokenizer('endraw', terms.rawText, terms.endrawTagStart)

export const inlineComment: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== HASH) return
  input.advance()
  while (true) {
    const next = current(input)
    if (next === NEWLINE || next < 0) break
    if ((next === PERCENT || next === BRACE_CLOSE) && input.peek(1) === BRACE_CLOSE) break
    input.advance()
  }
  input.acceptToken(terms.InlineComment)
})
