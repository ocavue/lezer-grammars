// Ported from https://code.haverbeke.berlin/codemirror/lang-liquid/src/tag/6.3.4/src/tokens.ts#L1-L102

import { ExternalTokenizer } from '@lezer/lr'

import {
  BRACE_OPEN,
  LOWERCASE_A,
  LOWERCASE_Z,
  NEWLINE,
  PERCENT,
  UPPERCASE_A,
  UPPERCASE_Z,
} from './unicode.ts'

function isLetter(char: number): boolean {
  return (
    (char >= UPPERCASE_A && char <= UPPERCASE_Z) || (char >= LOWERCASE_A && char <= LOWERCASE_Z)
  )
}

/**
 * @internal
 */
export function createRawTokenizer(
  endTag: string,
  text: number,
  tagStart: number,
  isTrim: (char: number) => boolean,
  isTagSpace: (char: number) => boolean,
): ExternalTokenizer {
  return new ExternalTokenizer((input) => {
    const start = input.pos
    while (true) {
      const next = input.next
      if (next === BRACE_OPEN && input.peek(1) === PERCENT) {
        const size = isTrim(input.peek(2)) ? 3 : 2
        let scan = size
        while (isTagSpace(input.peek(scan))) scan++
        let word = ''
        for (; ; scan++) {
          const char = input.peek(scan)
          if (!isLetter(char)) break
          word += String.fromCharCode(char)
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
