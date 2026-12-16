import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  CLOSE_BRACKET,
  COMMA,
  CR,
  DOUBLE_QUOTE,
  HASH,
  LF,
  SINGLE_QUOTE,
  SPACE,
  TAB,
} from './unicode.ts'

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB
}

function isEnd(char: number): boolean {
  return char < 0 || char === LF || char === CR || char === HASH
}

export const arrayElement: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (isSpace(input.next) || input.next === SINGLE_QUOTE || input.next === DOUBLE_QUOTE) return
  let end = 0
  for (let i = 0; ; i++) {
    const char = input.peek(i)
    if (char === COMMA || isEnd(char)) break
    if (char === CLOSE_BRACKET) {
      let next = i + 1
      while (isSpace(input.peek(next))) next++
      if (isEnd(input.peek(next))) break
    }
    if (!isSpace(char)) end = i + 1
  }
  if (end > 0) input.acceptToken(terms.elementText, end)
})
