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
  DOT,
  ZERO,
  NINE,
  UNDERSCORE,
  BOM,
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

function indentation(input: InputStream, end = 0) {
  let start = 0
  do {
    if (input.peek(end) === CR && input.peek(end + 1) === LF) end++
    start = ++end
    while (input.peek(end) === SPACE || input.peek(end) === TAB) end++
  } while (line(input.peek(end)))
  let code = end
  while (blockStart(input, code)) {
    const after = commentEnd(input, code)
    for (let i = code; i < after; i++) if (line(input.peek(i))) start = i + 1
    code = after
    while (input.peek(code) === SPACE || input.peek(code) === TAB) code++
  }
  return { end, code, column: code - start }
}

const LOOKAHEAD_MARGIN_CHARS = 26

function peekNextCode(input: InputStream, offset: number) {
  while (true) {
    while (input.peek(offset) === SPACE || input.peek(offset) === TAB) offset++
    const next = input.peek(offset)
    if (next < 0) return
    if (!line(next) && !(next === SLASH && input.peek(offset + 1) === SLASH)) break
    while (input.peek(offset) >= 0 && !line(input.peek(offset))) offset++
    if (input.peek(offset) < 0) return
    offset++
  }
  input.peek(offset + LOOKAHEAD_MARGIN_CHARS)
}

interface Level {
  column: number
  branch: boolean
  parent: Level | null
  hash: number
}

export const layout: ContextTracker<Level> = new ContextTracker<Level>({
  start: { column: 0, branch: false, parent: null, hash: 0 },
  hash: (level) => level.hash * 0x10000,
  shift(level, term, _stack, input) {
    if (term === t.dedent) return level.parent ?? level
    if ((term !== t.indent && term !== t.branchIndent) || !line(input.next)) return level
    const { column } = indentation(input)
    const branch = term === t.branchIndent || level.branch
    return {
      column,
      branch,
      parent: level,
      hash: Math.imul(level.hash, 31) + column * 2 + Number(branch),
    }
  },
})

const directives = new Set([
  'if',
  'else',
  'endif',
  'nowarn',
  'r',
  'load',
  'I',
  'line',
  'light',
  'time',
  'quit',
  'help',
  'indent',
  'silentCd',
  'cd',
  'reset',
])

function directive(input: InputStream, offset: number) {
  let name = ''
  for (let i = offset + 1; ; i++) {
    const c = input.peek(i)
    if (c < 0 || line(c) || c === SPACE || c === TAB || c === QUOTE || c === AT)
      return directives.has(name) ? name : null
    if (!/[a-z]/i.test(String.fromCharCode(c))) return null
    name += String.fromCharCode(c)
  }
}

function conditional(name: string | null) {
  return name === 'if' || name === 'else' || name === 'endif'
}

function startsCases(input: InputStream, offset: number) {
  let i = offset
  while (true) {
    while (input.peek(i) >= 0 && !line(input.peek(i))) i++
    if (input.peek(i) < 0) return false
    i = indentation(input, i).code
    const c = input.peek(i)
    if (line(c) || (c === SLASH && input.peek(i + 1) === SLASH)) continue
    return c === BAR || (c === HASH && conditional(directive(input, i)))
  }
}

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
    if (input.next === HASH && atLineStart(input)) {
      const name = directive(input, 0)
      if (name && (conditional(name) || !stack.canShift(t.innerBreak))) {
        while (input.peek(0) >= 0 && !line(input.peek(0))) input.advance()
        input.acceptToken(t.Directive)
      }
      return
    }
    if (!line(input.next)) return
    const { end, code, column } = indentation(input)
    const next = input.peek(code)
    const name = end === code && next === HASH ? directive(input, end) : null
    if (
      (code > end && (line(next) || next < 0)) ||
      (next === SLASH && input.peek(code + 1) === SLASH)
    ) {
      peekNextCode(input, code)
      input.acceptToken(t.commentBreak, end)
    } else if (stack.canShift(t.innerBreak)) input.acceptToken(t.innerBreak, end)
    else if (name === 'if' && stack.canShift(t.bodyIf)) input.acceptToken(t.bodyIf, end)
    else if (name === 'if' && stack.canShift(t.caseIf) && startsCases(input, end))
      input.acceptToken(t.caseIf, end)
    else if (name === 'else' && stack.canShift(t.caseElse)) input.acceptToken(t.caseElse, end)
    else if (name === 'endif' && stack.canShift(t.caseEnd)) input.acceptToken(t.caseEnd, end)
    else if (name && stack.canShift(t.branchBreak)) input.acceptToken(t.branchBreak, end)
    else if (name && stack.canShift(t.directiveBreak)) input.acceptToken(t.directiveBreak, end)
    else if (level.branch && (name === 'else' || name === 'endif') && stack.canShift(t.dedent))
      input.acceptToken(t.dedent)
    else if (conditional(name)) input.acceptToken(t.newline, end)
    else if (
      column === level.column &&
      next === BAR &&
      !/[|>]/.test(String.fromCharCode(input.peek(code + 1))) &&
      stack.canShift(t.caseBreak)
    )
      input.acceptToken(t.caseBreak, end)
    else if (next < 0) input.acceptToken(t.newline, end)
    else if (column < level.column && stack.canShift(t.dedent)) input.acceptToken(t.dedent)
    else if (column > level.column && stack.canShift(t.branchIndent))
      input.acceptToken(t.branchIndent, end)
    else if (column > level.column && stack.canShift(t.indent)) input.acceptToken(t.indent, end)
    else input.acceptToken(t.newline, end)
  },
  { contextual: true },
)

function stringEnd(input: InputStream, start: number) {
  let i = start
  let verbatim = input.peek(i) === AT
  if (verbatim) i++
  while (input.peek(i) === DOLLAR) i++
  if (input.peek(i) === AT) {
    verbatim = true
    i++
  }
  if (input.peek(i) !== QUOTE) return start
  const triple = input.peek(i + 1) === QUOTE && input.peek(i + 2) === QUOTE
  i += triple ? 3 : 1
  while (input.peek(i) >= 0) {
    const c = input.peek(i++)
    if (c === QUOTE) {
      if (triple) {
        if (input.peek(i) === QUOTE && input.peek(i + 1) === QUOTE) {
          i += 2
          break
        }
      } else if (verbatim && input.peek(i) === QUOTE) i++
      else break
    } else if (!triple && !verbatim && c === ESCAPE && input.peek(i) >= 0) i++
  }
  return input.peek(i) === BYTE ? i + 1 : i
}

function blockStart(input: InputStream, i: number) {
  return input.peek(i) === OPEN && input.peek(i + 1) === STAR && input.peek(i + 2) !== CLOSE
}

function commentEnd(input: InputStream, start: number) {
  let i = start + 2
  let depth = 1
  while (depth && input.peek(i) >= 0) {
    const c = input.peek(i)
    if (c === OPEN && input.peek(i + 1) === STAR) {
      depth++
      i += 2
    } else if (c === STAR && input.peek(i + 1) === CLOSE) {
      depth--
      i += 2
    } else if (c === APOSTROPHE) i = Math.max(i + 1, characterEnd(input, i))
    else if (c === QUOTE || c === AT) i = Math.max(i + 1, stringEnd(input, i))
    else i++
  }
  return i
}

function atLineStart(input: InputStream) {
  let i = -1
  while (input.peek(i) === SPACE || input.peek(i) === TAB) i--
  return input.peek(i) < 0 || line(input.peek(i)) || input.peek(i) === BOM
}

function characterEnd(input: InputStream, start: number) {
  let end = start + 2
  if (input.peek(start + 1) === ESCAPE) {
    const escape = String.fromCharCode(input.peek(start + 2))
    end =
      start +
      3 +
      (escape === 'u' ? 4 : escape === 'U' ? 8 : escape === 'x' || /\d/.test(escape) ? 2 : 0)
  }
  if (input.peek(end) !== APOSTROPHE) return start
  return end + 1 + (input.peek(end + 1) === BYTE ? 1 : 0)
}

function digit(c: number) {
  return c >= ZERO && c <= NINE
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
  if (digit(c)) {
    let i = 1
    while (digit(input.peek(i)) || input.peek(i) === UNDERSCORE) i++
    if (input.peek(i) === DOT && input.peek(i + 1) !== DOT && !digit(input.peek(i + 1))) {
      i++
      if (/e/i.test(String.fromCharCode(input.peek(i)))) {
        let exponent = i + 1
        if (/[+-]/.test(String.fromCharCode(input.peek(exponent)))) exponent++
        if (digit(input.peek(exponent))) {
          i = exponent + 1
          while (digit(input.peek(i)) || input.peek(i) === UNDERSCORE) i++
        }
      }
      if (/[fm]/i.test(String.fromCharCode(input.peek(i)))) i++
      input.acceptToken(t.trailingFloat, i)
    }
  } else if (c === SLASH && input.peek(1) === SLASH) {
    while (input.peek(0) >= 0 && !line(input.peek(0))) input.advance()
    peekNextCode(input, 0)
    input.acceptToken(t.Comment)
  } else if (blockStart(input, 0)) {
    const end = commentEnd(input, 0)
    peekNextCode(input, end)
    input.acceptToken(t.Comment, end)
  } else if (c === APOSTROPHE) {
    const end = characterEnd(input, 0)
    if (end) input.acceptToken(t.Character, end)
  } else {
    if (c === QUOTE || c === AT || c === DOLLAR) {
      const end = stringEnd(input, 0)
      if (end) {
        input.acceptToken(t.String, end)
        return
      }
    }
    let op = ''
    while (input.next >= 0) {
      const ch = String.fromCharCode(input.next)
      if (ch === '|' && input.peek(1) === BRACKET) break
      if (!'!%&*+-./<=>?@^|~:$'.includes(ch)) break
      if (ch === '/' && input.peek(1) === SLASH) break
      if ((ch === '$' || ch === '@') && input.peek(1) === QUOTE) break
      op += ch
      input.advance()
    }
    if (op === '.' && !/[\p{L}_(`[]/u.test(String.fromCharCode(input.next)))
      input.acceptToken(t.Operator)
    else if (op) input.acceptToken(operators.get(op) ?? t.Operator)
  }
})
