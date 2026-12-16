import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CARRIAGE_RETURN, COMMA, DOUBLE_QUOTE, NEWLINE, TAB } from './unicode.ts'

const FIELDS = [terms.Field1, terms.Field2, terms.Field3, terms.Field4, terms.Field5, terms.Field6]

function getDelimiter(stack: Stack): number {
  return stack.dialectEnabled(terms.Dialect_tsv) ? TAB : COMMA
}

function isLineEnd(char: number): boolean {
  return char === NEWLINE || char === CARRIAGE_RETURN || char < 0
}

export const fieldTokens: ExternalTokenizer = new ExternalTokenizer(
  (input: InputStream, stack: Stack) => {
    const delimiter = getDelimiter(stack)
    const first = input.next
    if (first < 0) {
      return
    }
    if (first === delimiter) {
      input.acceptToken(terms.delimiter, 1)
      return
    }
    if (first === CARRIAGE_RETURN) {
      input.acceptToken(terms.newline, input.peek(1) === NEWLINE ? 2 : 1)
      return
    }
    if (first === NEWLINE) {
      input.acceptToken(terms.newline, 1)
      return
    }
    let end = 0
    if (first === DOUBLE_QUOTE && delimiter === COMMA) {
      end = 1
      while (true) {
        const char = input.peek(end)
        if (char < 0) {
          break
        }
        end++
        if (char === DOUBLE_QUOTE) {
          if (input.peek(end) !== DOUBLE_QUOTE) {
            break
          }
          end++
        }
      }
    }
    while (true) {
      const char = input.peek(end)
      if (char === delimiter || isLineEnd(char)) {
        break
      }
      end++
    }
    const field = FIELDS.find((term) => stack.canShift(term))
    if (end > 0 && field !== undefined) {
      input.acceptToken(field, end)
    }
  },
  { contextual: true },
)
