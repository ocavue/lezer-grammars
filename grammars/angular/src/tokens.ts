// Ported from https://github.com/codemirror/lang-angular/blob/55bf1cdebf806484d223c694f8b84584a54d5794/src/tokens.ts#L1-L40

import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { AMPERSAND, BRACE_OPEN, DOUBLE_QUOTE, NEWLINE, SINGLE_QUOTE } from './unicode.ts'

export const text: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  while (true) {
    if (input.next === NEWLINE) {
      input.advance()
      break
    } else if ((input.next === BRACE_OPEN && input.peek(1) === BRACE_OPEN) || input.next < 0) {
      break
    }
    input.advance()
  }
  if (input.pos > start) input.acceptToken(terms.Text)
})

function attrContent(quote: number, token: number, script: boolean): ExternalTokenizer {
  return new ExternalTokenizer((input) => {
    const start = input.pos
    while (
      input.next !== quote &&
      input.next >= 0 &&
      (script ||
        (input.next !== AMPERSAND && (input.next !== BRACE_OPEN || input.peek(1) !== BRACE_OPEN)))
    ) {
      input.advance()
    }
    if (input.pos > start) input.acceptToken(token)
  })
}

export const attrSingle: ExternalTokenizer = attrContent(
  SINGLE_QUOTE,
  terms.attributeContentSingle,
  false,
)
export const attrDouble: ExternalTokenizer = attrContent(
  DOUBLE_QUOTE,
  terms.attributeContentDouble,
  false,
)
export const scriptAttrSingle: ExternalTokenizer = attrContent(
  SINGLE_QUOTE,
  terms.scriptAttributeContentSingle,
  true,
)
export const scriptAttrDouble: ExternalTokenizer = attrContent(
  DOUBLE_QUOTE,
  terms.scriptAttributeContentDouble,
  true,
)
