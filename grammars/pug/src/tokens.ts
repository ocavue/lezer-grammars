import { parser as javascript } from '@lezer/javascript'
import type { InputStream } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as t from './parser.gen.terms.ts'
import {
  BOM,
  LF,
  CR,
  TAB,
  SPACE,
  HASH,
  BANG,
  BACKSLASH,
  LEFT_BRACE,
  RIGHT_BRACE,
  LEFT_BRACKET,
  LEFT_PAREN,
  COLON,
  EQUAL,
} from './unicode.ts'

type Level = { width: number; parent?: Level; hash: number }

function blank(c: number) {
  return c === SPACE || c === TAB
}

function breakAt(c: number) {
  return c === LF || c === CR
}

function end(c: number) {
  return c < 0 || breakAt(c)
}

function char(input: InputStream, n = 0) {
  return String.fromCharCode(input.peek(n))
}

function width(input: InputStream, start = 0) {
  let n = start
  while (blank(input.peek(n))) n++
  return n - start
}

export const indentation: ContextTracker<Level> = new ContextTracker<Level>({
  start: { width: 0, hash: 0 },
  shift(level, term, _stack, input) {
    if (term === t.dedent) return level.parent ?? level
    if (term !== t.indent) return level
    const size = width(input)
    return size > level.width
      ? { width: size, parent: level, hash: (level.hash * 31 + size) % 2147483647 }
      : level
  },
  hash: (level) => level.hash * 0x10000,
})

export const layout: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const level = stack.context as Level
    if (input.next < 0 && stack.canShift(t.eof)) return input.acceptToken(t.eof)
    if (input.next >= 0 && input.pos && !breakAt(input.peek(-1))) return
    const n = width(input)
    const next = input.peek(n)
    if (breakAt(next)) return
    if (level.parent && (next < 0 || n < level.width)) return input.acceptToken(t.dedent)
    if (n && next >= 0 && n > level.width && stack.canShift(t.indent))
      return input.acceptToken(t.indent, n)
    if (next < 0) return
    if (n || next === BOM) input.acceptToken(t.padding, n + Number(next === BOM))
  },
  { contextual: true },
)

export const raw: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!breakAt(input.next)) return
    const base = (stack.context as Level).width
    let n = 0,
      last = 0
    while (breakAt(input.peek(n))) {
      n += input.peek(n) === CR && input.peek(n + 1) === LF ? 2 : 1
      const size = width(input, n)
      n += size
      if (breakAt(input.peek(n))) continue
      if (size <= base || input.peek(n) < 0) break
      while (!end(input.peek(n))) n++
      last = n
    }
    if (last) input.acceptToken(stack.canShift(t.CommentBody) ? t.CommentBody : t.RawBody, last)
  },
  { contextual: true },
)

const keywords = new Map<string, number>([
  ['if', t.If],
  ['unless', t.If],
  ['else', t.Else],
  ['each', t.Each],
  ['for', t.Each],
  ['while', t.While],
  ['case', t.CaseKeyword],
  ['when', t.When],
  ['default', t.Default],
  ['mixin', t.MixinKeyword],
  ['include', t.IncludeKeyword],
  ['extends', t.IncludeKeyword],
  ['extend', t.IncludeKeyword],
  ['block', t.BlockKeyword],
  ['append', t.BlockKeyword],
  ['prepend', t.BlockKeyword],
  ['doctype', t.DoctypeKeyword],
  ['yield', t.Yield],
])
export const head: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (!/\w/.test(char(input))) return
  let word = ''
  while (/[\w-]/.test(char(input)) || (input.next === COLON && /[\w-]/.test(char(input, 1)))) {
    word += char(input)
    input.advance()
  }
  const keyword =
    blank(input.next) || end(input.next) || input.next === COLON ? keywords.get(word) : undefined
  input.acceptToken(keyword ?? t.TagName)
})

function scan(input: InputStream, term: number) {
  let quote = '',
    previous = '',
    n = 0
  const closes: string[] = []
  let inlineMode = 'tag'
  let inlineDepth = 0
  while (input.peek(n) >= 0) {
    const c = char(input, n)
    if (
      breakAt(input.peek(n)) &&
      term !== t.ArgumentText &&
      !(term === t.Value && closes.length > 0) &&
      quote !== '`'
    )
      break
    if (term === t.InlineTag && !quote && closes.length === 0) {
      if (c === ']') {
        if (!inlineDepth) break
        inlineDepth--
        inlineMode = 'text'
        n++
        continue
      }
      if (inlineMode === 'tag') {
        if (c === ':' && blank(input.peek(n + 1))) {
          n += 1 + width(input, n + 1)
          previous = ''
          continue
        }
        if (c === '=' || (c === '-' && !previous)) inlineMode = 'code'
        else if (blank(input.peek(n))) inlineMode = 'text'
      }
      if (inlineMode === 'text') {
        if (c === '\\' && !end(input.peek(n + 1))) n++
        else if (c === '#' && char(input, n + 1) === '[') {
          inlineDepth++
          inlineMode = 'tag'
          previous = ''
          n++
        } else if ((c === '#' || c === '!') && char(input, n + 1) === '{') {
          closes.push('}')
          n++
        }
        n++
        continue
      }
    }
    if (quote) {
      if (c === '\\' && input.peek(n + 1) >= 0) n++
      else if (c === quote) quote = ''
    } else {
      if (closes.length === 0) {
        if (term === t.Test && c === ':' && blank(input.peek(n + 1))) break
        if (term === t.Binding && blank(input.peek(n))) {
          const after = n + width(input, n)
          const word = char(input, after) + char(input, after + 1)
          if ((word === 'in' || word === 'of') && blank(input.peek(after + 2))) break
          n = after
          continue
        }
        if (term === t.Value) {
          if (c === ',' || c === ')') break
          if (n && blank(input.peek(n)) && !/[+*/%?:&|=<>!~-]/.test(previous)) {
            const after = n + width(input, n)
            const next = char(input, after)
            const prefix =
              n <= 6 ? Array.from({ length: n }, (_, i) => char(input, i)).join('') : ''
            const unary = /^(?:new|typeof|void|delete|await)$/.test(prefix)
            const operator =
              /[+*/%?&|=<>-]/.test(next) ||
              (next === ':' && blank(input.peek(after + 1))) ||
              (next === '.' && char(input, after + 1) !== '.')
            if (!unary && !operator) break
            n = after
            continue
          }
        }
        if ((term === t.ArgumentText && c === ')') || (term === t.Expression && c === '}')) break
      }
      if (c === '"' || c === "'" || c === '`') quote = c
      else if (c === '(') closes.push(')')
      else if (c === '[') closes.push(']')
      else if (c === '{') closes.push('}')
      else if (c === closes.at(-1)) closes.pop()
      if (!blank(input.peek(n))) previous = c
    }
    n++
  }
  if (n) input.acceptToken(term, n)
}

export const attributes: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(t.Value)) return scan(input, t.Value)
    const n = width(input)
    const op =
      input.peek(n) === EQUAL ? 1 : input.peek(n) === BANG && input.peek(n + 1) === EQUAL ? 2 : 0
    if (op) return input.acceptToken(t.Assign, n + op + width(input, n + op))
    if (n || end(input.next)) return
    const quote = char(input)
    if (quote === "'" || quote === '"') {
      input.advance()
      while (!end(input.next) && char(input) !== quote) input.advance()
      if (char(input) === quote) input.advance()
    } else {
      if (/[\s(),!=]/.test(quote)) return
      while (!end(input.next) && !/[\s(),!=]/.test(char(input))) input.advance()
    }
    input.acceptToken(t.AttributeName)
  },
  { contextual: true },
)

function script(input: InputStream) {
  if (blank(input.next)) return
  let line = ''
  while (!end(input.peek(line.length))) line += char(input, line.length)
  const text = line.trim()
  const opensBlock =
    text.endsWith('{') &&
    (!text.includes('/') || javascript.parse(text).resolveInner(text.length, -1).name === '{')
  if (text.startsWith('}'))
    return input.acceptToken(opensBlock ? t.ScriptBranch : t.ScriptEnd, line.length)
  if (opensBlock) return input.acceptToken(t.ScriptStart, line.length)
  if (text === 'else') return input.acceptToken(t.Otherwise, line.length)
  const control = /^(?:else\s+)?(?:if|while)(?=\s*\()/.exec(line)
  if (control && text.endsWith(')')) {
    const statement = javascript.parse(text).topNode.lastChild
    if (statement?.getChild('ParenthesizedExpression')?.to === text.length)
      return input.acceptToken(t.Control, control[0].length)
  }
  return scan(input, t.Script)
}

export const code: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (breakAt(input.next) && stack.canShift(t.ArgumentText)) return scan(input, t.ArgumentText)
    if (end(input.next)) return
    if (input.next === LEFT_PAREN && stack.canShift(t.ArgOpen))
      return input.acceptToken(t.ArgOpen, 1)

    if (stack.canShift(t.Script) || (input.next === RIGHT_BRACE && stack.canShift(t.ScriptEnd)))
      return script(input)
    for (const term of [t.Expression, t.ArgumentText, t.Test, t.Binding, t.InlineTag]) {
      if (stack.canShift(term)) return scan(input, term)
    }
  },
  { contextual: true },
)

export const rest: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (end(input.next)) return
    while (!end(input.next)) input.advance()
    input.acceptToken(
      stack.canShift(t.Path) ? t.Path : stack.canShift(t.TypeName) ? t.TypeName : t.BlockName,
    )
  },
  { contextual: true },
)

export const content: ExternalTokenizer = new ExternalTokenizer((input) => {
  let n = 0
  while (!end(input.peek(n))) {
    const c = input.peek(n),
      next = input.peek(n + 1)
    if (
      ((c === HASH || c === BANG) && next === LEFT_BRACE) ||
      (c === HASH && next === LEFT_BRACKET)
    )
      break
    if (c === BACKSLASH && !end(next)) n++
    n++
  }
  if (n) input.acceptToken(t.Text, n)
})
