import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CARRIAGE_RETURN, LOWERCASE_D, NEWLINE, PIPE, SPACE, TAB } from './unicode.ts'

const lookaheadLimit = 256

export const boundaries: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    let offset = 0
    let newline = false
    while (offset < lookaheadLimit) {
      const ch = input.peek(offset)
      if (ch === NEWLINE || ch === CARRIAGE_RETURN) newline = true
      else if (ch !== SPACE && ch !== TAB) break
      offset++
    }
    if (!newline) return

    const first = input.peek(offset)
    if (first !== LOWERCASE_D && first !== PIPE) return

    let line = ''
    for (; offset < lookaheadLimit; offset++) {
      const ch = input.peek(offset)
      if (ch < 0 || ch === NEWLINE || ch === CARRIAGE_RETURN) break
      line += String.fromCharCode(ch)
    }

    if (/^def\s+\S+:/.test(line) && stack.canShift(terms.beforeMethod)) {
      input.acceptToken(terms.beforeMethod)
    } else if (/^\|\s*\([^()'"`#]*\)\s*->/.test(line) && stack.canShift(terms.beforeOverload)) {
      input.acceptToken(terms.beforeOverload)
    }
  },
  { contextual: true },
)
