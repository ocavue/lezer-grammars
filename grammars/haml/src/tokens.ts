import { ContextTracker, ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  TAB,
  LF,
  CR,
  SPACE,
  HASH,
  BACKSLASH,
  OPEN,
  CLOSE,
  BRACKET,
  RIGHT,
  SINGLE,
  DOUBLE,
  COMMA,
  PIPE,
} from './unicode.ts'

type Level = { width: number; parent?: Level; hash: number }

function width(input: InputStream, offset = 0): number {
  let n = 0
  while (input.peek(offset + n) === SPACE || input.peek(offset + n) === TAB) n++
  return n
}

function boundary(c: number): boolean {
  return c < 0 || c === LF || c === CR
}

function newline(input: InputStream, pos: number): number {
  return input.peek(pos) === CR && input.peek(pos + 1) === LF ? 2 : 1
}

export const layout: ContextTracker<Level> = new ContextTracker<Level>({
  start: { width: 0, hash: 0 },
  shift(level, term, _stack, input) {
    if (term === terms.indent) {
      const n = width(input)
      if (n > level.width) return { width: n, parent: level, hash: Math.imul(level.hash, 31) + n }
    }
    if (term === terms.dedent) return level.parent ?? level
    return level
  },
  hash: (level) => level.hash,
})

export const indentation: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const level = stack.context as Level
    if (stack.canShift(terms.end)) {
      if (!boundary(input.next)) return
      if (input.next < 0) return input.acceptToken(terms.end)
      let pos = newline(input, 0)
      const flat = stack.canShift(terms.continued)
      while (input.peek(pos) >= 0) {
        const n = width(input, pos)
        if (!boundary(input.peek(pos + n))) {
          if (flat && n > level.width) return input.acceptToken(terms.continued, pos + n)
          break
        }
        pos += n
        if (input.peek(pos) < 0) break
        pos += newline(input, pos)
      }
      return input.acceptToken(terms.end, pos)
    }
    const n = width(input)
    const c = input.peek(n)
    if (boundary(c) && c >= 0 && stack.canShift(terms.blank))
      return input.acceptToken(terms.blank, n + newline(input, n))
    if ((c < 0 || n < level.width) && level.parent && stack.canShift(terms.dedent))
      return input.acceptToken(terms.dedent)
    if (c < 0) {
      if (n) input.acceptToken(terms.blank, n)
      return
    }
    if (n > level.width && stack.canShift(terms.indent)) return input.acceptToken(terms.indent)
    if (stack.canShift(terms.start)) input.acceptToken(terms.start, n)
  },
  { contextual: true },
)

function readLine(input: InputStream, from: number) {
  let end = from
  let last = from
  while (!boundary(input.peek(end))) {
    const ch = input.peek(end)
    if (ch !== SPACE && ch !== TAB) last = end
    end++
  }
  return {
    end,
    pipe: input.peek(last) === PIPE && input.peek(last - 1) === SPACE,
    comma: input.peek(last) === COMMA,
  }
}

export const expressions: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    if (boundary(c)) return
    const term =
      c === OPEN && stack.canShift(terms.RubyAttributes)
        ? terms.RubyAttributes
        : c === BRACKET && stack.canShift(terms.ObjectReference)
          ? terms.ObjectReference
          : stack.canShift(terms.Expression)
            ? terms.Expression
            : 0
    if (!term) {
      const kind = stack.canShift(terms.CommentText)
        ? terms.CommentText
        : stack.canShift(terms.Ruby)
          ? terms.Ruby
          : 0
      if (!kind || width(input)) return
      let line = readLine(input, 0)
      if (kind === terms.Ruby) {
        while (input.peek(line.end) >= 0 && (line.pipe || line.comma)) {
          const next = readLine(input, line.end + newline(input, line.end))
          if (line.pipe && !next.pipe) break
          line = next
        }
      }
      input.advance(line.end)
      return input.acceptToken(kind)
    }
    let depth = 0,
      quote = 0,
      last = 0
    const open = term === terms.ObjectReference ? BRACKET : OPEN
    const close = open === BRACKET ? RIGHT : CLOSE
    while (input.next >= 0) {
      const ch = input.peek(0)
      if (boundary(ch)) {
        if (term !== terms.RubyAttributes || quote || (last !== COMMA && last !== OPEN)) break
        input.advance(newline(input, 0))
        last = 0
        continue
      }
      if (quote) {
        if (ch === quote) quote = 0
        if (ch === BACKSLASH && !boundary(input.peek(1))) input.advance()
      } else if (ch === SINGLE || ch === DOUBLE) quote = ch
      else if (ch === open) depth++
      else if (ch === close) {
        if (!depth) break
        if (--depth === 0 && term !== terms.Expression) {
          input.advance()
          return input.acceptToken(term)
        }
      }
      if (ch !== SPACE && ch !== TAB) last = ch
      input.advance()
    }
    if (term === terms.Expression && c !== CLOSE) input.acceptToken(term)
  },
  { contextual: true },
)

export const text: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!stack.canShift(terms.Text)) return
    if (stack.canShift(terms.TagName)) {
      const prefix = String.fromCharCode(input.next, input.peek(1), input.peek(2))
      if (/^(?:[%/=~\\-]|[.#:][\w:@-]|!!!|[!&][=~])/.test(prefix)) return
    }
    let len = 0
    while (!boundary(input.peek(len))) {
      if (input.peek(len) === HASH && input.peek(len + 1) === OPEN) break
      if (input.peek(len) === BACKSLASH && !boundary(input.peek(len + 1))) len++
      len++
    }
    if (len) input.acceptToken(terms.Text, len)
  },
  { contextual: true },
)
