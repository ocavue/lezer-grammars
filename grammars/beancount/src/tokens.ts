import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  ASTERISK,
  HASH,
  PERCENT,
  EXCLAMATION,
  AMPERSAND,
  QUESTION,
  COLON,
  LF,
  CR,
} from './unicode.ts'

export const headings: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (![ASTERISK, HASH, PERCENT, EXCLAMATION, AMPERSAND, QUESTION, COLON].includes(input.next))
    return
  if (input.pos > 0 && input.peek(-1) !== LF) return
  while (input.next >= 0 && input.next !== LF && input.next !== CR) input.advance()
  input.acceptToken(terms.Heading)
})
