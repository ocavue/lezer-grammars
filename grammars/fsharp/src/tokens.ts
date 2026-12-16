import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as t from './parser.gen.terms.ts'
import {
  LF,
  CR,
  SPACE,
  TAB,
  QUOTE,
  ESCAPE,
  APOSTROPHE,
  OPEN,
  STAR,
  CLOSE,
  SLASH,
  AT,
  DOLLAR,
  BYTE,
  BRACKET,
  BAR,
  HASH,
  GREATER,
} from './unicode.ts'

const words = new Map<string, number>()

function add(term: number, names: string) {
  for (const name of names.split(' ')) words.set(name, term)
}
add(t.LetKeyword, 'let use')
add(t.AndKeyword, 'and')
add(t.ModuleKeyword, 'module namespace')
add(t.TypeKeyword, 'type exception')
add(t.MemberKeyword, 'member override abstract default static interface')
add(t.ValKeyword, 'val extern')
add(t.OpenKeyword, 'open')
add(t.IfKeyword, 'if then else elif')
add(t.MatchKeyword, 'match function')
add(t.HandlerKeyword, 'try with finally')
add(t.LoopKeyword, 'for while do')
add(t.Boolean, 'true false')
add(t.Null, 'null')
add(
  t.Keyword,
  'as assert base begin class delegate done downcast downto end fixed fun global in inherit inline internal lazy mutable new of or private public rec return select struct to upcast void when yield sig',
)

export function specialize(value: unknown, _stack: unknown): number {
  return words.get(String(value)) ?? -1
}

function line(c: number) {
  return c === LF || c === CR
}

function indentation(input: InputStream) {
  let end = 0
  let start = 0
  do {
    if (input.peek(end) === CR && input.peek(end + 1) === LF) end++
    start = ++end
    while (input.peek(end) === SPACE || input.peek(end) === TAB) end++
  } while (line(input.peek(end)))
  return { end, column: end - start }
}

interface Level {
  column: number
  parent: Level | null
  hash: number
}

export const layout: ContextTracker<Level> = new ContextTracker<Level>({
  start: { column: 0, parent: null, hash: 0 },
  hash: (level) => level.hash,
  shift(level, term, _stack, input) {
    if (term === t.dedent) return level.parent ?? level
    if (term !== t.indent || !line(input.next)) return level
    const { column } = indentation(input)
    return { column, parent: level, hash: Math.imul(level.hash, 31) + column }
  },
})

export const contextual: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const level = stack.context as Level
    if (input.next < 0) {
      if (level.parent && stack.canShift(t.dedent)) input.acceptToken(t.dedent)
      return
    }
    if (input.next === GREATER && input.peek(1) === BRACKET && stack.canShift(t.AttributeEnd)) {
      input.acceptToken(t.AttributeEnd, 2)
      return
    }
    if (!line(input.next)) return
    const { end, column } = indentation(input)
    const next = input.peek(end)
    if (stack.canShift(t.innerBreak)) input.acceptToken(t.innerBreak, end)
    else if (next === HASH && stack.canShift(t.directiveBreak))
      input.acceptToken(t.directiveBreak, end)
    else if (
      column === level.column &&
      next === BAR &&
      !/[|>]/.test(String.fromCharCode(input.peek(end + 1))) &&
      stack.canShift(t.caseBreak)
    )
      input.acceptToken(t.caseBreak, end)
    else if (next < 0) input.acceptToken(t.newline, end)
    else if (column < level.column && stack.canShift(t.dedent)) input.acceptToken(t.dedent)
    else if (column > level.column && stack.canShift(t.indent)) input.acceptToken(t.indent, end)
    else input.acceptToken(t.newline, end)
  },
  { contextual: true },
)

function readString(input: InputStream) {
  let i = 0
  let verbatim = false
  if (input.peek(i) === AT) {
    verbatim = true
    i++
  }
  while (input.peek(i) === DOLLAR) i++
  if (input.peek(i) === AT) {
    verbatim = true
    i++
  }
  if (input.peek(i) !== QUOTE) return false
  const triple = input.peek(i + 1) === QUOTE && input.peek(i + 2) === QUOTE
  input.advance(i + (triple ? 3 : 1))
  while (input.next >= 0) {
    const c = input.next
    if (c === QUOTE) {
      if (triple) {
        if (input.peek(1) === QUOTE && input.peek(2) === QUOTE) {
          input.advance(3)
          break
        }
      } else if (verbatim && input.peek(1) === QUOTE) {
        input.advance(2)
        continue
      } else {
        input.advance()
        break
      }
    }
    if (!triple && !verbatim && c === ESCAPE && input.peek(1) >= 0) input.advance()
    input.advance()
  }
  if (input.peek(0) === BYTE) input.advance()
  input.acceptToken(t.String)
  return true
}
const operators = new Map([
  ['=', t.Equal],
  ['->', t.Arrow],
  ['|', t.Bar],
  ['.', t.Dot],
  [':', t.Colon],
])

export const literals: ExternalTokenizer = new ExternalTokenizer((input) => {
  const c = input.next
  if (c === SLASH && input.peek(1) === SLASH) {
    while (input.peek(0) >= 0 && !line(input.peek(0))) input.advance()
    input.acceptToken(t.Comment)
  } else if (c === OPEN && input.peek(1) === STAR && input.peek(2) !== CLOSE) {
    input.advance(2)
    let depth = 1
    while (depth && input.peek(0) >= 0) {
      if (input.peek(0) === OPEN && input.peek(1) === STAR) {
        depth++
        input.advance(2)
      } else if (input.peek(0) === STAR && input.peek(1) === CLOSE) {
        depth--
        input.advance(2)
      } else input.advance()
    }
    input.acceptToken(t.Comment)
  } else if (c === APOSTROPHE) {
    let end = 2
    if (input.peek(1) === ESCAPE) {
      const escape = String.fromCharCode(input.peek(2))
      end =
        3 + (escape === 'u' ? 4 : escape === 'U' ? 8 : escape === 'x' || /\d/.test(escape) ? 2 : 0)
    }
    if (input.peek(end) === APOSTROPHE)
      input.acceptToken(t.Character, end + 1 + (input.peek(end + 1) === BYTE ? 1 : 0))
  } else {
    if ((c === QUOTE || c === AT || c === DOLLAR) && readString(input)) return
    let op = ''
    while (input.next >= 0) {
      const ch = String.fromCharCode(input.next)
      if (ch === '|' && input.peek(1) === BRACKET) break
      if (!'!%&*+-./<=>?@^|~:$#'.includes(ch)) break
      if (ch === '/' && input.peek(1) === SLASH) break
      if (ch === '#' && !op) break
      if ((ch === '$' || ch === '@') && input.peek(1) === QUOTE) break
      op += ch
      input.advance()
    }
    if (op === '.' && !/[\p{L}_(`[]/u.test(String.fromCharCode(input.next)))
      input.acceptToken(t.Operator)
    else if (op) input.acceptToken(operators.get(op) ?? t.Operator)
  }
})
