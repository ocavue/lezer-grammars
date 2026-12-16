// Ported from https://code.haverbeke.berlin/codemirror/lang-jinja/src/tag/6.0.1/src/tokens.ts#L1-L88

import { createRawTokenizer } from '@lezer-grammars/html'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { BRACE_OPEN, DASH, HASH, NEWLINE, PERCENT, SPACE, TAB, TILDE } from './unicode.ts'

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

export const raw: ExternalTokenizer = createRawTokenizer(
  'endverbatim',
  terms.rawText,
  terms.endrawTagStart,
  isTrim,
  isSpace,
)
