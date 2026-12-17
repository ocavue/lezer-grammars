import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  SPACE,
  TAB,
  LF,
  CR,
  SLASH,
  QUOTE,
  APOSTROPHE,
  OPEN_PAREN,
  CLOSE_PAREN,
  COLON,
  BACKSLASH,
} from './unicode.ts'

interface Indentation {
  unit: number
  depth: number
  continued?: boolean
}

function width(input: InputStream, offset = 0) {
  let size = 0
  while (input.peek(offset + size) === SPACE || input.peek(offset + size) === TAB) size++
  return size
}

export const indentation: ContextTracker<Indentation> = new ContextTracker<Indentation>({
  start: { unit: 0, depth: 0 },
  shift(context, term, _stack, input) {
    const { unit, depth } = context
    if (term === terms.LineContinuation) return { unit, depth, continued: true }
    if (term === terms.indent && width(input))
      return { unit: unit || width(input), depth: depth + 1 }
    if (term === terms.dedent && depth) return { unit, depth: depth - 1 }
    return context.continued ? { unit, depth } : context
  },
  hash({ unit, depth, continued }) {
    const hash = Math.imul(unit, 65537) + depth
    return (continued ? ~hash : hash) * 0x10000
  },
  reuse(context, node, _stack, input) {
    if (context.unit)
      return context.continued ? { unit: context.unit, depth: context.depth } : context
    let unit = 0
    node.iterate({
      enter(child) {
        if (child.type.id === terms.Block && !unit) unit = width(input, child.from)
        return !unit
      },
    })
    return unit ? { unit, depth: 0 } : context
  },
})

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === -1 && stack.canShift(terms.eof)) {
      input.acceptToken(terms.eof)
      return
    }
    const size = width(input)
    const next = input.peek(size)
    const blank = next === LF || next === CR || (next === SLASH && input.peek(size + 1) === SLASH)
    const { unit, depth, continued } = stack.context as Indentation
    const lineStart = input.peek(-1) === LF && !continued
    if (!blank && (input.pos === 0 || lineStart || input.next === -1)) {
      const current = unit * depth
      if ((next === -1 || size < current) && depth && stack.canShift(terms.dedent)) {
        input.acceptToken(terms.dedent)
        return
      }
      if (size > current && next !== -1) {
        if ((unit && size !== current + unit) || !stack.canShift(terms.indent)) return
        input.advance(size)
        input.acceptToken(terms.indent)
        return
      }
    }
    if (size) {
      input.advance(size)
      input.acceptToken(terms.space)
    }
  },
  { contextual: true },
)

const separators = new Set([
  -1,
  SPACE,
  TAB,
  CR,
  LF,
  QUOTE,
  APOSTROPHE,
  OPEN_PAREN,
  CLOSE_PAREN,
  COLON,
])

export const words: ExternalTokenizer = new ExternalTokenizer((input) => {
  let value = ''
  while (!separators.has(input.next)) {
    if (input.next === SLASH && input.peek(1) === SLASH) break
    if (input.next === BACKSLASH && (input.peek(1) === LF || input.peek(1) === CR)) break
    value += String.fromCharCode(input.next)
    input.advance()
  }
  if (!value) return
  if (value.startsWith('$')) input.acceptToken(terms.VariableName)
  else if (!Number.isNaN(Number(value))) input.acceptToken(terms.Number)
  else if (/^[+*/%=<>!&|-]+$/.test(value)) input.acceptToken(terms.Operator)
  else input.acceptToken(terms.word)
})
