// Ported from https://code.haverbeke.berlin/codemirror/lang-jinja/src/tag/6.0.1/src/tokens.ts#L1-L88

import { createRawTokenizer } from '@lezer-grammars/html'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { BRACE_OPEN, DASH, HASH, NEWLINE, PERCENT, SPACE } from './unicode.ts'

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

function isTrim(): boolean {
  return false
}

function isTagSpace(char: number): boolean {
  return char === SPACE || char === NEWLINE
}

export const raw: ExternalTokenizer = createRawTokenizer(
  'endraw',
  terms.rawText,
  terms.endrawTagStart,
  isTrim,
  isTagSpace,
)
