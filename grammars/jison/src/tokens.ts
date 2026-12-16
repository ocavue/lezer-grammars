import { ExternalTokenizer, type InputStream, type LRParser } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { SLASH, STAR, LF, CR, SPACE, TAB, LEX, PERCENT, CLOSE_BRACE } from './unicode.ts'

const lookahead = 2048

export const tailEnd: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === CLOSE_BRACE) {
    input.advance(lookahead)
    input.acceptToken(terms.TailClose)
  } else if (input.next === PERCENT && input.peek(1) === PERCENT) {
    input.advance(lookahead)
    input.acceptToken(terms.TailSection)
  }
})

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
  while (text.length < lookahead) {
    const c = input.peek(text.length)
    if (c < 0) break
    text += String.fromCharCode(c)
  }
  if (text.length === lookahead && !text.includes('%%')) return false
  const tree = tail.parse(text)
  const end = tree.topNode.lastChild
  if (end?.type.id === terms.TailClose) return false
  if (text.length < lookahead) return true
  if (end?.type.id !== terms.TailSection) return false

  const lineStart = text.lastIndexOf('\n', end.from)
  const cursor = tree.cursor()
  while (cursor.next()) {
    const { type, from } = cursor
    if (type.isError) return false
    if (type.id === terms.Comment || text.charCodeAt(from) !== SLASH) continue
    if (text.charCodeAt(from + 1) === STAR) return false
    if (from > lineStart && type.id !== terms.RegExp) return false
  }
  return true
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
