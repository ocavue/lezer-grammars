import { ExternalTokenizer, type InputStream, type LRParser } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SLASH, STAR, LF, CR, SPACE, TAB, PERCENT, LEX } from './unicode.ts'

function startsProduction(input: InputStream, tail: LRParser): boolean {
  let previous = -1
  while (input.peek(previous) === SPACE || input.peek(previous) === TAB) previous--
  if (input.peek(previous) !== LF && input.peek(previous) !== CR) return false

  let head = ''
  for (let i = 0; i < 128; i++) {
    const c = input.peek(i)
    if (c < 0 || c === LF || c === CR) break
    head += String.fromCharCode(c)
  }
  if (!/^[a-z_][\w.-]*[ \t]*:/i.test(head)) return false

  let text = ''
  for (let i = 0; i < 2048; i++) {
    const c = input.peek(i)
    if (c < 0 || (c === LF && input.peek(i + 1) === PERCENT && input.peek(i + 2) === PERCENT)) {
      return !text.includes('}') || !tail.parse(text).topNode.getChild('}')
    }
    text += String.fromCharCode(c)
  }
  return false
}

export function createBoundaries(tail?: LRParser): ExternalTokenizer {
  return new ExternalTokenizer(
    (input, stack) => {
      if (
        input.next === SLASH &&
        input.peek(1) !== SLASH &&
        input.peek(1) !== STAR &&
        !(
          stack.canShift(terms.lexEnd) &&
          String.fromCharCode(input.peek(1), input.peek(2), input.peek(3)) === LEX
        ) &&
        stack.canShift(terms.division) &&
        !stack.canShift(terms.RegExp)
      ) {
        input.advance()
        input.acceptToken(terms.division)
      } else if (tail && stack.canShift(terms.beforeProduction) && startsProduction(input, tail)) {
        input.acceptToken(terms.beforeProduction)
      }
    },
    { contextual: true },
  )
}

export const boundaries: ExternalTokenizer = createBoundaries()
