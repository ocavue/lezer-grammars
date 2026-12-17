import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  COMMA,
  RIGHT,
  HASH,
  DOT,
  AMP,
  LF,
  CR,
  SPACE,
  TAB,
  OPEN,
  CLOSE,
  PAREN,
  SLASH,
  STAR,
  SEMI,
  AT,
  COLON,
  SINGLE,
  DOUBLE,
  ESCAPE,
} from './unicode.ts'

type Level = { width: number; parent?: Level; hash: number }

function spaces(input: InputStream, i: number): number {
  while (input.peek(i) === SPACE || input.peek(i) === TAB) i++
  return i
}

function boundary(c: number): boolean {
  return c < 0 || c === LF || c === CR
}

function word(c: number): boolean {
  return c >= 0 && /[\w$\u{80}-\u{FEFE}-]/u.test(String.fromCharCode(c))
}

export const layout: ContextTracker<Level> = new ContextTracker<Level>({
  start: { width: 0, hash: 0 },
  shift(level, term, _stack, input) {
    if (term === terms.indent || term === terms.OpenBrace) {
      const width = term === terms.indent ? spaces(input, 0) : -1
      if (width === -1 ? input.next === OPEN : width > level.width)
        return { width, parent: level, hash: Math.imul(level.hash, 31) + width }
    }
    if (term === terms.dedent || term === terms.CloseBrace) return level.parent ?? level
    return level
  },
  hash: (level) => level.hash,
})

export const breaks: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const level = stack.context as Level
    if ((input.next < 0 || input.next === CLOSE) && stack.canShift(terms.implicitEnd))
      return input.acceptToken(terms.implicitEnd)
    if (level.width < 0 || (input.next >= 0 && !boundary(input.peek(-1)))) return
    const width = spaces(input, 0)
    const c = input.peek(width)
    if (c === LF || c === CR) return
    if ((width < level.width || c < 0) && level.parent && stack.canShift(terms.dedent))
      return input.acceptToken(terms.dedent)
    if (c >= 0 && width > level.width && stack.canShift(terms.indent))
      input.acceptToken(terms.indent, width)
  },
  { contextual: true },
)

function commentEnd(input: InputStream, i: number): number {
  if (input.peek(i + 1) === SLASH) {
    while (!boundary(input.peek(i))) i++
    return i
  }
  if (input.peek(i + 1) !== STAR) return i
  i += 2
  while (input.peek(i) >= 0) {
    if (input.peek(i) === STAR && input.peek(i + 1) === SLASH) return i + 2
    i++
  }
  return i
}

function interpolationEnd(input: InputStream, i: number, atHead = false): number {
  if (!atHead && input.peek(i - 1) === SPACE && input.peek(i + 1) === SPACE) return 0
  for (let j = i + 1; !boundary(input.peek(j)); j++) {
    const c = input.peek(j)
    if (c === CLOSE) return j > i + 1 ? j + 1 : 0
    if (c === OPEN || c === COLON || c === SEMI) return 0
  }
  return 0
}

export const braces: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === OPEN)
      input.acceptToken(
        stack.canShift(terms.OpenBrace) && !interpolationEnd(input, 0)
          ? terms.OpenBrace
          : terms.interpolationStart,
        1,
      )
  },
  { contextual: true },
)

function skipTrivia(input: InputStream, pos: number): number {
  let i = spaces(input, pos)
  while (input.peek(i) === SLASH) {
    const end = commentEnd(input, i)
    if (end === i) break
    i = spaces(input, end)
  }
  return i
}

function continuationStart(input: InputStream, comma: number): number {
  const start = skipTrivia(input, comma + 1)
  let i = start
  while (input.peek(i) === CR || input.peek(i) === LF) i++
  if (i === start) return 0
  const next = skipTrivia(input, i)
  return boundary(input.peek(next)) ? 0 : next
}

function hasBlock(input: InputStream, width: number): boolean {
  let quote = 0
  let depth = 0
  let last = 0
  for (let i = 0; ; i++) {
    const c = input.peek(i)
    if (!quote && c === SLASH) {
      const end = commentEnd(input, i)
      if (end > i) {
        i = end - 1
        continue
      }
    }
    if (boundary(c)) {
      if (depth > 0 || last === COLON) return false
      while (input.peek(i) === LF || input.peek(i) === CR) {
        const start = ++i
        i = spaces(input, start)
        if (!boundary(input.peek(i))) return i - start > width
      }
      return false
    }
    if (c !== SPACE && c !== TAB) last = c
    if (c === ESCAPE && input.peek(i + 1) >= 0) i++
    else if (quote) {
      if (c === quote) quote = 0
    } else if (c === SINGLE || c === DOUBLE) quote = c
    else if (c === PAREN) depth++
    else if (c === RIGHT) depth--
    else if (c === COMMA && depth === 0) {
      const next = continuationStart(input, i)
      if (next) i = next - 1
    } else if (c === OPEN) {
      const end = interpolationEnd(input, i, i === 0)
      if (!end) return true
      i = end - 1
    } else if (c === SEMI || c === CLOSE) return false
  }
}

function startsProperty(input: InputStream): boolean {
  const end = interpolationEnd(input, 0, true)
  if (!end) return false
  const c = input.peek(spaces(input, end))
  return !boundary(c) && c !== CLOSE && c !== SEMI
}

export const continuation: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === COMMA && continuationStart(input, 0))
    input.acceptToken(terms.continuedComma, 1)
})

export const heads: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    if (
      boundary(c) ||
      c === SPACE ||
      c === TAB ||
      c === SEMI ||
      c === CLOSE ||
      (c === SLASH && (input.peek(1) === SLASH || input.peek(1) === STAR))
    )
      return
    let i = c === AT ? 1 : 0
    let name = ''
    while (word(input.peek(i))) name += String.fromCharCode(input.peek(i++))
    if (c === AT && i > 1) return input.acceptToken(terms.AtKeyword, i)
    if (name === 'for') return input.acceptToken(terms.eachStart)
    if (name === 'if' || name === 'else' || name === 'unless')
      return input.acceptToken(terms.ifStart)
    if (name === 'return') return input.acceptToken(terms.returnStart)
    const j = spaces(input, i)
    const next = input.peek(j)
    const pair = String.fromCharCode(next, input.peek(j + 1))
    if (i && /^(?:=(?!=)|[?+*/%-]=)/.test(pair)) return input.acceptToken(terms.VariableName, i)
    const level = stack.context as Level
    const call = i && input.peek(i) === PAREN
    if (hasBlock(input, level.width < 0 ? Infinity : level.width))
      return input.acceptToken(call ? terms.functionStart : terms.selectorStart)
    if (c === OPEN && startsProperty(input)) return input.acceptToken(terms.propertyStart)
    if (
      i &&
      !call &&
      !boundary(next) &&
      next !== SEMI &&
      next !== CLOSE &&
      /^[a-z_$-]/i.test(name) &&
      (j > i || next === COLON || next === OPEN)
    )
      return input.acceptToken(terms.propertyStart)
    input.acceptToken(terms.expressionStart)
  },
  { contextual: true },
)

export const names: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (word(input.peek(-1)) || !word(input.next)) return
  let i = 1
  while (word(input.peek(i))) i++
  if (input.peek(i) === PAREN) input.acceptToken(terms.FunctionName, i)
})

export const selectors: ExternalTokenizer = new ExternalTokenizer((input) => {
  const c = input.next
  if (c === AMP) return input.acceptToken(terms.ParentSelector, 1)
  if (c !== DOT && c !== HASH && c !== COLON) return
  const start = c === COLON && input.peek(1) === COLON ? 2 : 1
  let i = start
  while (word(input.peek(i))) i++
  if (i > start)
    input.acceptToken(
      c === DOT ? terms.ClassSelector : c === HASH ? terms.IdSelector : terms.PseudoSelector,
      i,
    )
})

export const propertyParts: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (
      ((input.next === OPEN && word(input.peek(-1))) ||
        (input.peek(-1) === CLOSE && (word(input.next) || input.next === OPEN))) &&
      stack.canShift(terms.join)
    )
      input.acceptToken(terms.join)
    if (input.next === COLON) input.acceptToken(terms.propertyColon, 1)
  },
  { contextual: true },
)

export const urls: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.peek(-1) !== PAREN) return
  let i = 0
  while (word(input.peek(i))) i++
  if (input.peek(i) === COLON) i++
  if (input.peek(i) !== SLASH || input.peek(i + 1) !== SLASH) return
  while (!boundary(input.peek(i)) && input.peek(i) !== RIGHT) i++
  input.acceptToken(terms.Url, i)
})
