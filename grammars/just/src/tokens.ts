import type { InputStream } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { AT, BRACE_OPEN, CARRIAGE_RETURN, DASH, NEWLINE, SPACE, TAB } from './unicode.ts'

function at(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isLineEnd(input: InputStream, offset: number): boolean {
  const ch = at(input, offset)
  return (
    ch === NEWLINE || ch === -1 || (ch === CARRIAGE_RETURN && at(input, offset + 1) === NEWLINE)
  )
}

function isInterpolationStart(input: InputStream, offset: number): boolean {
  return at(input, offset) === BRACE_OPEN && at(input, offset + 1) === BRACE_OPEN
}

function isEscapedBraces(input: InputStream, offset: number): boolean {
  return isInterpolationStart(input, offset) && isInterpolationStart(input, offset + 2)
}

export const bodyTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (isLineEnd(input, 0)) return
    if (stack.canShift(terms.LinePrefix)) {
      let end = 0
      while (end < 2 && (at(input, end) === AT || at(input, end) === DASH)) end++
      if (end > 0 && !(end === 2 && at(input, 0) === at(input, 1))) {
        input.acceptToken(terms.LinePrefix, end)
        return
      }
    }
    if (!stack.canShift(terms.Text)) return
    if (isInterpolationStart(input, 0) && !isEscapedBraces(input, 0)) {
      input.acceptToken(terms.interpolationStart, 2)
      return
    }
    let end = 0
    while (!isLineEnd(input, end)) {
      if (isEscapedBraces(input, end)) {
        end += 4
      } else if (isInterpolationStart(input, end)) {
        break
      } else {
        end++
      }
    }
    if (end > 0) input.acceptToken(terms.Text, end)
  },
  { contextual: true },
)

const openers = new Set([
  terms.parenOpen,
  terms.bracketOpen,
  terms.braceOpen,
  terms.interpolationStart,
])

const closers = new Set([
  terms.parenClose,
  terms.bracketClose,
  terms.braceClose,
  terms.interpolationEnd,
])

export const trackDepth: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(depth, term) {
    if (openers.has(term)) return depth + 1
    if (closers.has(term)) return Math.max(0, depth - 1)
    return depth
  },
  hash: (depth) => depth * 0x10000,
})

function lineBreakLength(input: InputStream, offset: number): number {
  const ch = at(input, offset)
  if (ch === NEWLINE) return 1
  if (ch === CARRIAGE_RETURN && at(input, offset + 1) === NEWLINE) return 2
  return 0
}

export const newlineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = lineBreakLength(input, 0)
    if (first === 0) return
    if (stack.canShift(terms.bodyNewline)) {
      let end = first
      while (true) {
        let indent = end
        while (at(input, indent) === SPACE || at(input, indent) === TAB) indent++
        const next = lineBreakLength(input, indent)
        if (next > 0) {
          end = indent + next
          continue
        }
        if (indent > end && at(input, indent) !== -1) {
          input.acceptToken(terms.bodyNewline, indent)
          return
        }
        break
      }
    }
    if ((stack.context as number) > 0 && !stack.canShift(terms.newline)) {
      input.acceptToken(terms.ignoredNewline, first)
    } else {
      input.acceptToken(terms.newline, first)
    }
  },
  { contextual: true },
)
