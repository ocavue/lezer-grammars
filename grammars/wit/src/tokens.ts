import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { COLON, SPACE, TAB, LF, CR, SLASH, STAR, LPAREN } from './unicode.ts'

export function reserved(value: unknown, _stack: unknown): number {
  return value === 'from' ? terms.fromKeyword : -1
}

function space(code: number): boolean {
  return code === SPACE || code === TAB || code === LF || code === CR
}

function skipTrivia(input: InputStream, offset: number): number {
  while (true) {
    const code = input.peek(offset)
    if (space(code)) {
      offset++
    } else if (code === SLASH && input.peek(offset + 1) === SLASH) {
      offset += 2
      while (input.peek(offset) >= 0 && input.peek(offset) !== LF && input.peek(offset) !== CR)
        offset++
    } else if (code === SLASH && input.peek(offset + 1) === STAR) {
      offset += 2
      let depth = 1
      while (depth && input.peek(offset) >= 0) {
        const ch = input.peek(offset++)
        if (ch === SLASH && input.peek(offset) === STAR) {
          depth++
          offset++
        } else if (ch === STAR && input.peek(offset) === SLASH) {
          depth--
          offset++
        }
      }
    } else {
      return offset
    }
  }
}

function signature(input: InputStream, offset: number): boolean {
  let word = ''
  while (word.length <= 5) {
    const char = String.fromCharCode(input.peek(offset))
    if (!/[a-z0-9-]/i.test(char)) break
    word += char
    offset++
  }
  if (word === 'func' || word === 'async') return true
  return (word === 'get' || word === 'set') && input.peek(skipTrivia(input, offset)) === LPAREN
}

export const separator: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== COLON) return
  const start = skipTrivia(input, 1)
  const previous = input.peek(-1)
  if (signature(input, start)) {
    input.acceptToken(terms.functionColon, 1)
  } else if (start > 1 || space(previous) || previous === SLASH) {
    input.acceptToken(terms.labelColon, 1)
  }
})
