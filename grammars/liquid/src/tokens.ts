// Ported from https://code.haverbeke.berlin/codemirror/lang-liquid/src/tag/6.3.4/src/tokens.ts#L1-L102

import { createRawTokenizer } from '@lezer-grammars/html'
import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BRACE_CLOSE,
  BRACE_OPEN,
  DASH,
  HASH,
  LOWERCASE_D,
  LOWERCASE_E,
  LOWERCASE_N,
  NEWLINE,
  PERCENT,
  SPACE,
} from './unicode.ts'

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

function isTrim(char: number): boolean {
  return char === DASH
}

function isTagSpace(char: number): boolean {
  return char === SPACE || char === NEWLINE
}

export const comment: ExternalTokenizer = createRawTokenizer(
  'endcomment',
  terms.commentText,
  terms.endcommentTagStart,
  isTrim,
  isTagSpace,
)

export const raw: ExternalTokenizer = createRawTokenizer(
  'endraw',
  terms.rawText,
  terms.endrawTagStart,
  isTrim,
  isTagSpace,
)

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
