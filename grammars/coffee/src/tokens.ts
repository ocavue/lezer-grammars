import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  TAB,
  LF,
  CR,
  SPACE,
  DOUBLE,
  HASH,
  SINGLE,
  PAREN,
  DOT,
  SLASH,
  COLON,
  BACKSLASH,
  BACKTICK,
  BRACE,
} from './unicode.ts'

function spaces(input: InputStream, pos: number) {
  while (input.peek(pos) === SPACE || input.peek(pos) === TAB) pos++
  return pos
}

function line(c: number) {
  return c === LF || c === CR
}

function afterBreak(input: InputStream) {
  return input.next === CR && input.peek(1) === LF ? 2 : 1
}

function triple(input: InputStream, c: number, i = 0) {
  return input.peek(i) === c && input.peek(i + 1) === c && input.peek(i + 2) === c
}

function char(input: InputStream, i: number) {
  return String.fromCharCode(input.peek(i))
}

function escaped(input: InputStream, i: number) {
  return input.peek(i) === BACKSLASH && input.peek(i + 1) !== -1 ? 2 : 1
}

interface Level {
  width: number
  parent?: Level
  hash: number
}
export const layout: ContextTracker<Level> = new ContextTracker<Level>({
  start: { width: 0, hash: 0 },
  shift(level, term, _stack, input) {
    if (term === terms.indent && line(input.next)) {
      const start = afterBreak(input)
      const width = spaces(input, start) - start
      if (width > level.width)
        return { width, parent: level, hash: Math.imul(level.hash, 31) + width }
    }
    if (term === terms.dedent && level.parent) return level.parent
    return level
  },
  hash(level) {
    return level.hash
  },
})

const strings = [
  [terms.pattern, terms.endHere, SLASH, true],
  [terms.blockLiteral, terms.endBlock, SINGLE, true],
  [terms.literal, terms.endSingle, SINGLE, false],
  [terms.multiline, terms.endTriple, DOUBLE, true],
  [terms.text, terms.endQuote, DOUBLE, false],
] as const

export const content: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const mode = strings.find(([term]) => stack.canShift(term))
    if (!mode) return
    const [text, close, delimiter, multi] = mode
    let i = 0
    while (input.peek(i) !== -1) {
      const c = input.peek(i)
      if (delimiter !== SINGLE && c === HASH && input.peek(i + 1) === BRACE) {
        if (!i) return input.acceptToken(terms.interpolationStart, 2)
        break
      }
      if (c === delimiter && (!multi || triple(input, c, i))) {
        if (i) break
        let end = multi ? 3 : 1
        if (delimiter === SLASH) while (/[dgimsuy]/.test(char(input, end))) end++
        return input.acceptToken(close, end)
      }
      if (line(c)) {
        const after = i + (c === CR && input.peek(i + 1) === LF ? 2 : 1)
        if (multi || line(input.peek(after)) || spaces(input, after) > after) i = after
        break
      }
      i += escaped(input, i)
    }
    if (i) input.acceptToken(text, i)
  },
  { contextual: true },
)

const words = new Map<string, number>()
for (const [term, list] of [
  [terms.Boolean, 'true false on off yes no'],
  [terms.Null, 'null undefined NaN Infinity'],
  [terms.This, 'this super'],
  [terms.For, 'for'],
  [
    terms.ControlKeyword,
    'if then else unless loop while until when by own switch break continue return throw try catch finally yield await',
  ],
  [terms.Keyword, 'class extends import export default from as new do'],
  [terms.WordOp, 'or and is isnt not in of instanceof typeof delete'],
] as const)
  for (const word of list.split(' ')) words.set(word, term)

function wordAt(input: InputStream, i: number) {
  let word = ''
  while (input.peek(i) !== -1 && /[\w$\u{80}-\u{FEFE}]/u.test(char(input, i)))
    word += char(input, i++)
  return word
}

function regexEnd(input: InputStream, start = 0) {
  if (input.peek(start + 1) === SLASH) return 0
  if (/\s/.test(char(input, start + 1))) {
    let prev = start - 1
    while (input.peek(prev) === SPACE || input.peek(prev) === TAB) prev--
    if (prev >= 0 || /[\w$)\]}'"]/.test(char(input, prev))) return 0
  }
  let set = false
  for (let i = start + 1; input.peek(i) !== -1 && !line(input.peek(i)); i += escaped(input, i)) {
    const c = char(input, i)
    if (c === '[') set = true
    if (c === ']') set = false
    if (c === '/' && !set) {
      i++
      while (/[dgimsuy]/.test(char(input, i))) i++
      return /[\w$]/.test(char(input, i)) ? 0 : i
    }
  }
  return 0
}

export const scan: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    const level = stack.context as Level
    if (c === -1 || line(c)) {
      const start = c === -1 ? 0 : afterBreak(input)
      const end = spaces(input, start)
      const next = input.peek(end)
      if (c !== -1 && stack.canShift(terms.continuation)) {
        if (
          end > start ||
          line(next) ||
          /[)}\]#]/.test(char(input, end)) ||
          !/[)}\]]/.test(char(input, -1))
        )
          input.acceptToken(terms.continuation, start)
        return
      }
      if (line(next)) return
      if (
        (next === -1 || end - start < level.width) &&
        level.parent &&
        stack.canShift(terms.dedent)
      )
        return input.acceptToken(terms.dedent)
      if (next !== -1 && end - start > level.width && stack.canShift(terms.indent))
        return input.acceptToken(terms.indent, end)
      return
    }
    if (c === SPACE || c === TAB) {
      if (stack.canShift(terms.implicit)) input.acceptToken(terms.implicit, spaces(input, 0))
      return
    }
    if (char(input, 0) === '[' && /[\w$)\]}?'"]/.test(char(input, -1)))
      return input.acceptToken(terms.indexOpen, 1)
    if (c === BACKSLASH) {
      const end = spaces(input, 1)
      if (line(input.peek(end)))
        return input.acceptToken(
          terms.LineContinuation,
          end + (input.peek(end) === CR && input.peek(end + 1) === LF ? 2 : 1),
        )
    }
    if (c === SINGLE) {
      if (triple(input, c)) return input.acceptToken(terms.tripleSingle, 3)
      return input.acceptToken(terms.single, 1)
    }
    if (c === HASH || c === BACKTICK) {
      const multi = triple(input, c) && (c !== HASH || input.peek(3) !== HASH)
      let i = multi ? 3 : 1
      while (input.peek(i) !== -1) {
        if (!multi && c === HASH) {
          if (line(input.peek(i))) break
        } else if (multi ? triple(input, c, i) : input.peek(i) === c) {
          i += multi ? 3 : 1
          break
        }
        i += c === HASH ? 1 : escaped(input, i)
      }
      if (c === BACKTICK) return input.acceptToken(terms.JavaScript, i)
      return input.acceptToken(
        stack.canShift(terms.LineComment) ? terms.LineComment : terms.Comment,
        i,
      )
    }
    if (char(input, 0) === '@') return input.acceptToken(terms.This, 1)
    if (c === DOUBLE && triple(input, c)) return input.acceptToken(terms.triple, 3)
    if (c === SLASH) {
      if (triple(input, c)) return input.acceptToken(terms.here, 3)
      if (!/[\w$)\]}'"]/.test(char(input, -1))) {
        const end = regexEnd(input)
        if (end) input.acceptToken(terms.RegExp, end)
      }
      return
    }
    if (!/[a-z_$\u{80}-\u{FEFE}]/iu.test(char(input, 0))) return
    const name = wordAt(input, 0)
    const end = spaces(input, name.length)
    const next = input.peek(end)
    const member =
      input.peek(-1) === DOT ||
      (input.peek(-1) === COLON && input.peek(-2) === COLON) ||
      char(input, -1) === '@'
    if (next === COLON && input.peek(end + 1) !== COLON)
      return input.acceptToken(terms.key, name.length)
    const keyword = member ? undefined : words.get(name)
    if (keyword) return input.acceptToken(keyword, name.length)
    const following = words.get(wordAt(input, end))
    const arg =
      next !== -1 &&
      (/[\w$@'"([{\u{80}-\u{FEFE}]/u.test(char(input, end)) ||
        (next === SLASH && (triple(input, SLASH, end) || regexEnd(input, end) > 0)))
    if (
      next === PAREN ||
      (char(input, end) === '?' && input.peek(end + 1) === PAREN && end === name.length) ||
      (end > name.length &&
        arg &&
        following !== terms.WordOp &&
        following !== terms.ControlKeyword &&
        following !== terms.For &&
        following !== terms.Keyword)
    )
      return input.acceptToken(terms.Callee, name.length)
    input.acceptToken(member ? terms.PropertyName : terms.VariableName, name.length)
  },
  { contextual: true },
)
