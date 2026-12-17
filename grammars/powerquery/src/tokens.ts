import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

export const optionalMarker: ExternalTokenizer = new ExternalTokenizer((input) => {
  for (const letter of 'optional') {
    if (input.next !== letter.charCodeAt(0)) return
    input.advance()
  }
  if (/[\s\u{85}#/=\],]/u.test(String.fromCharCode(input.next))) {
    input.acceptToken(terms.optionalField)
  }
})
