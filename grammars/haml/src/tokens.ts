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
  hash: (level) => level.hash * 0x10000,
})

export const indentation: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.space)) {
      let pos = width(input)
      if (input.peek(pos) === LF || input.peek(pos) === CR) {
        const next = pos + newline(input, pos)
        const end = next + width(input, next)
        if (/[\w:@)-]/.test(String.fromCharCode(input.peek(end)))) pos = end
      }
      if (pos) input.acceptToken(terms.space, pos)
      return
    }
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

function readLine(input: InputStream, from: number, ruby = false) {
  let end = from
  let last = from - 1
  while (!boundary(input.peek(end))) {
    const ch = input.peek(end)
    if (ch !== SPACE && ch !== TAB) last = end
    end++
  }
  return {
    end,
    trimmed: last + 1,
    pipe: continuation(input, last) && !blockParameters(input, from, last, ruby),
    comma: last >= from && input.peek(last) === COMMA,
  }
}

function continuation(input: InputStream, last: number): boolean {
  if (last < 0 || input.peek(last) !== PIPE) return false
  const before = input.peek(last - 1)
  return before === SPACE || before === TAB
}

function nextContinuation(input: InputStream, end: number): number {
  while (input.peek(end) >= 0) {
    const from = end + newline(input, end)
    const line = readLine(input, from)
    if (line.trimmed > from) return line.pipe ? from : -1
    end = line.end
  }
  return -1
}

function blockParameters(input: InputStream, from: number, last: number, ruby: boolean): boolean {
  if (!ruby) {
    const start = from + width(input, from)
    const prefix = String.fromCharCode(
      input.peek(start),
      input.peek(start + 1),
      input.peek(start + 2),
    )
    if (!/^(?:-(?!#)|[!&]?(?:=(?!=)|~))/.test(prefix)) return false
  }
  let line = ''
  for (let pos = from; pos <= last; pos++) line += String.fromCharCode(input.peek(pos))
  return /\bdo\s*\|[^|]*\|$/.test(line)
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
      let line = readLine(input, 0, kind === terms.Ruby)
      if (kind === terms.Ruby) {
        while (input.peek(line.end) >= 0 && (line.pipe || line.comma)) {
          const from = line.end + newline(input, line.end)
          const next = readLine(input, from, true)
          if (line.pipe && !next.pipe) break
          line = next
        }
      }
      input.advance(kind === terms.Ruby ? line.trimmed : line.end)
      return input.acceptToken(kind)
    }
    let depth = 0,
      quote = 0,
      last = 0
    let pipe = false
    const open = term === terms.ObjectReference ? BRACKET : OPEN
    const close = open === BRACKET ? RIGHT : CLOSE
    while (input.next >= 0) {
      const ch = input.peek(0)
      if (boundary(ch)) {
        if (term === terms.Expression && pipe) {
          const next = nextContinuation(input, 0)
          if (next < 0) break
          input.advance(next)
          pipe = false
          continue
        }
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
      if (ch !== SPACE && ch !== TAB) {
        pipe = ch === PIPE && continuation(input, 0)
        last = ch
      }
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
    let last = -1
    while (true) {
      const ch = input.peek(len)
      if (boundary(ch)) {
        if (ch < 0 || !continuation(input, last) || stack.canShift(terms.continued)) break
        const next = nextContinuation(input, len)
        if (next < 0) break
        last = -1
        len = next
        continue
      }
      if (ch === HASH && input.peek(len + 1) === OPEN) break
      if (ch === BACKSLASH && !boundary(input.peek(len + 1))) len++
      len++
      if (ch !== SPACE && ch !== TAB) last = len - 1
    }
    if (len) input.acceptToken(terms.Text, len)
  },
  { contextual: true },
)
