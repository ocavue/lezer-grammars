import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  STAR,
  EQUAL,
  SLASH,
  PIPE,
  LF,
  CR,
  TAB,
  SPACE,
  DOT,
  COLON,
  LOWER_A,
  LOWER_Z,
} from './unicode.ts'

const sections = new Set([
  'input',
  'output',
  'when',
  'script',
  'shell',
  'exec',
  'stub',
  'take',
  'main',
  'emit',
  'publish',
  'stage',
  'topic',
  'prompt',
])

export const syntax: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = input.next
    if (first === SLASH) {
      const second = input.peek(1)
      if (second !== STAR && second !== SLASH && second !== EQUAL && stack.canShift(terms.divide)) {
        input.advance()
        input.acceptToken(terms.divide)
      }
      return
    }
    if (first === LF || first === CR) {
      let i = 1
      while (
        input.peek(i) === SPACE ||
        input.peek(i) === TAB ||
        input.peek(i) === CR ||
        input.peek(i) === LF
      )
        i++
      if (
        input.peek(i) === PIPE ||
        (input.peek(i) === SLASH && input.peek(i + 1) === SLASH) ||
        (input.peek(i) === DOT && input.peek(i + 1) !== DOT)
      ) {
        input.advance(i)
        input.acceptToken(terms.continuation)
      }
      return
    }
    if (first < LOWER_A || first > LOWER_Z) return
    let i = 1
    while (i < 8 && input.peek(i) >= LOWER_A && input.peek(i) <= LOWER_Z) i++
    let end = i
    while (input.peek(end) === SPACE || input.peek(end) === TAB) end++
    if (input.peek(end) !== COLON) return
    let word = ''
    for (let j = 0; j < i; j++) word += String.fromCharCode(input.peek(j))
    if (sections.has(word) && stack.canShift(terms.SectionName)) {
      input.advance(i)
      input.acceptToken(terms.SectionName)
    }
  },
  { contextual: true },
)

export function specializeType(value: unknown, _stack: unknown): number {
  return typeof value === 'string' &&
    /^(?:[A-Z]|int$|long$|double$|boolean$|float$|byte$|short$|char$|void$)/.test(value)
    ? terms.typeIdentifier
    : -1
}

function depthAfter(depth: number, term: number): number {
  if (term === terms.Open || term === terms.InterpolationStart) return depth + 1
  return term === terms.Close ? depth - 1 : depth
}

export const nesting: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift: depthAfter,
  reuse(depth, node) {
    return depthAfter(depth, node.type.id)
  },
  hash: (depth) => depth,
})
