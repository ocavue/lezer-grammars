import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { LF, CR } from './unicode.ts'

function line(input: InputStream, offset: number) {
  let value = ''
  let i = offset
  let c = input.peek(i)
  while (c >= 0 && c !== LF && c !== CR) {
    value += String.fromCharCode(c)
    c = input.peek(++i)
  }
  const next = c < 0 ? i : i + (c === CR && input.peek(i + 1) === LF ? 2 : 1)
  return { value, next }
}

function width(s: string) {
  let n = 0
  for (const c of s) {
    if (c === ' ') n++
    else if (c === '\t') n += 8 - (n % 8)
    else break
  }
  return n
}

function body(input: InputStream, offset: number, base: number, literal = false) {
  const start = offset
  let end = start
  let quote = ''
  while (input.peek(offset) >= 0) {
    const row = line(input, offset)
    const s = row.value
    if (s.trim()) {
      if (literal && end === start && width(s) === base && /^[\p{P}\p{S}]/u.test(s.trimStart()))
        quote = s.trimStart().charAt(0)
      if (quote ? !s.trimStart().startsWith(quote) || width(s) !== base : width(s) <= base) break
      end = offset + s.length
    } else if (quote) break
    offset = row.next
  }
  return end
}

const bullet = /^[-+*•‣⁃](?=\s|$)/u
const enumerator = /^(?:\((?:\d+|[#a-z]|[ivxlcdm]+)\)|(?:\d+|[#a-z]|[ivxlcdm]+)[.)])(?=\s|$)/iu

const field = /^:.+?:(?=\s|$)/u

function romanValue(label: string) {
  const digits = 'IVXLCDM'
  const values = [1, 5, 10, 50, 100, 500, 1000]
  let total = 0
  let previous = 0
  for (const char of label.toUpperCase()) {
    const value = values[digits.indexOf(char)]
    if (!value) return 0
    total += value > previous ? value - 2 * previous : value
    previous = value
  }
  return total
}

function continuesList(marker: string, below: string, base: number) {
  if (!below.trim() || width(below) !== base) return true
  const next = enumerator.exec(below.trimStart())?.[0]
  if (!next || marker.at(-1) !== next.at(-1) || marker.startsWith('(') !== next.startsWith('('))
    return false
  const start = marker.startsWith('(') ? 1 : 0
  const a = marker.slice(start, -1)
  const b = next.slice(start, -1)
  if (b === '#') return true
  if (/^\d+$/u.test(a)) return Number(b) === Number(a) + 1
  if (a.length === 1 && b.length === 1 && b.charCodeAt(0) === a.charCodeAt(0) + 1) return true
  const value = romanValue(a)
  return (
    value > 0 && romanValue(b) === value + 1 && (a === a.toUpperCase()) === (b === b.toUpperCase())
  )
}

function contentIndent(prefix: string, input: InputStream, offset: number) {
  const s = prefix.trimStart()
  if (field.test(s)) {
    const base = width(prefix)
    let min = Infinity
    while (input.peek(offset) >= 0) {
      const row = line(input, offset)
      if (row.value.trim()) {
        const indent = width(row.value)
        if (indent <= base) break
        min = Math.min(min, indent)
        if (min === base + 1) break
      }
      offset = row.next
    }
    return min
  }
  const marker = bullet.exec(s) ?? enumerator.exec(s)
  return marker
    ? width(' '.repeat(width(prefix) + marker[0].length) + s.slice(marker[0].length))
    : width(prefix)
}

const prefixes: [RegExp, number][] = [
  [bullet, terms.Bullet],
  [enumerator, terms.Enumerator],
  [/^\.\.\s+(?:\|[^|]+\|\s+)?[\w.-]+::(?=\s|$)/u, terms.DirectiveName],
  [/^(?:\.\.\s+_.+?:|__)(?=\s|$)/u, terms.TargetName],
  [/^\.\.\s+\[(?:\d+|#[\w.-]*|\*)\]/u, terms.FootnoteLabel],
  [/^\.\.\s+\[[\w.-]+\]/u, terms.CitationLabel],
  [field, terms.FieldName],
  [/^\|(?=\s|$)/u, terms.LineMark],
]
const adornment = /^([\p{P}\p{S}])\1+$/u

export const blocks: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    if (input.next < 0) return
    const { value, next } = line(input, 0)
    const s = value.trimStart()
    const pad = value.length - s.length
    const base = width(value)
    if (!s) return input.acceptTokenTo(terms.blank, input.pos + next)
    const accept = (term: number, size: number) => input.acceptTokenTo(term, input.pos + size)
    if (/^\.\.\s+(?:code|code-block|sourcecode|raw|math)::/iu.test(s)) {
      return accept(terms.CodeBlock, Math.max(value.length, body(input, next, base)))
    }
    for (const [pattern, term] of prefixes) {
      const match = pattern.exec(s)
      if (!match) continue
      if (term === terms.Enumerator && !continuesList(match[0], line(input, next).value, base))
        break
      return accept(term, pad + match[0].length)
    }
    if (/^\.\.(?:\s|$)/u.test(s))
      return accept(terms.Comment, Math.max(value.length, body(input, next, base)))
    if (/^(?:\+[-=+]+\+|=+(?:\s+=+)+)\s*$/u.test(s)) return accept(terms.TableBorder, value.length)
    const below = line(input, next)
    const bar = below.value.trimEnd()
    if (adornment.test(s.trimEnd())) {
      if (bar && line(input, below.next).value.trimEnd() === value.trimEnd())
        return accept(terms.Title, below.next + value.trimEnd().length)
      if (s.trimEnd().length >= 4) return accept(terms.Transition, value.length)
    } else if (!pad && adornment.test(bar) && bar.length >= s.trimEnd().length) {
      return accept(terms.Title, next + bar.length)
    }
    accept(pad ? terms.indent : terms.start, pad)
  },
  { contextual: true },
)

const paired: [RegExp, RegExp, number][] = [
  [/\*\*(?!\s)/uy, /(?<!\s)\*\*(?![\p{L}\d_])/gu, terms.Strong],
  [/\*(?![\s*])/uy, /(?<!\s)\*(?![\p{L}\d_])/gu, terms.Emphasis],
  [/``(?!\s)/uy, /(?<!\s)``(?![\p{L}\d_])/gu, terms.Literal],
  [/\|(?!\s)/uy, /(?<!\s)\|_{0,2}(?![\p{L}\d_])/gu, terms.SubstitutionReference],
]

const patterns: [RegExp, number][] = [
  [/\\./uy, terms.Escape],
  [/`[^`]+`__?/uy, terms.Reference],
  [/(?::[\w.-]+:)?`[^`]+`(?::[\w.-]+:)?/uy, terms.InterpretedText],
  [/\[(?:\d+|#[\w.-]*|\*)\]_/uy, terms.FootnoteReference],
  [/\[[\w.-]+\]_/uy, terms.CitationReference],
  [/(?:https?|ftp):\/\/[^\s<>]*[\w/#]/iuy, terms.URL],
  [/[\p{L}\d][\p{L}\d_.-]*__?/uy, terms.Reference],
]

const rows = new WeakMap<
  InputStream,
  { from: number; value: string; literal: number; exhausted: Set<number> }
>()

export const paragraphContinuation: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== LF && input.next !== CR) return
  const offset = input.next === CR && input.peek(1) === LF ? 2 : 1
  const below = line(input, offset).value
  if (/^[\p{L}\d]/u.test(below) && !enumerator.test(below)) {
    input.acceptTokenTo(terms.continuation, input.pos + offset)
  }
})

export const inline: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    const c = input.next
    if (c < 0 || c === LF || c === CR)
      return input.acceptTokenTo(
        terms.end,
        input.pos + (c < 0 ? 0 : c === CR && input.peek(1) === LF ? 2 : 1),
      )
    let row = rows.get(input)
    if (!row || input.pos < row.from || input.pos >= row.from + row.value.length) {
      const value = line(input, 0).value
      const trimmed = value.trimEnd()
      row = {
        exhausted: new Set(),
        from: input.pos,
        value,
        literal: trimmed.endsWith('::') ? trimmed.length - 2 : -1,
      }
      rows.set(input, row)
    }
    const s = row.value
    const start = input.pos - row.from
    for (let i = start; i < s.length; i++) {
      if (i === row.literal) {
        if (i > start) return input.acceptTokenTo(terms.text, row.from + i)
        let back = -1
        while (input.peek(back) >= 0 && input.peek(back) !== LF && input.peek(back) !== CR) back--
        const prefix = line(input, back + 1).value
        const blank = line(input, line(input, 0).next)
        if (!blank.value.trim()) {
          const base = contentIndent(prefix, input, blank.next)
          const stop = body(input, blank.next, base, true)
          if (stop > blank.next) return input.acceptTokenTo(terms.LiteralBlock, input.pos + stop)
        }
      }
      if (i && s[i] !== '\\' && /[\p{L}\d_\\]/u.test(s.charAt(i - 1))) continue
      for (const [open, close, term] of paired) {
        if (row.exhausted.has(term)) continue
        open.lastIndex = i
        if (!open.test(s)) continue
        close.lastIndex = open.lastIndex + 1
        if (!close.test(s)) {
          row.exhausted.add(term)
          continue
        }
        if (i > start) return input.acceptTokenTo(terms.text, row.from + i)
        return input.acceptTokenTo(term, row.from + close.lastIndex)
      }
      for (const [pattern, term] of patterns) {
        if (term === terms.Reference && i && /[.-]/u.test(s.charAt(i - 1)) && s.charAt(i) !== '`')
          continue
        pattern.lastIndex = i
        const m = pattern.exec(s)
        if (
          !m ||
          m.index !== i ||
          (term !== terms.Escape && /[\p{L}\d_]/u.test(s.charAt(pattern.lastIndex)))
        )
          continue
        if (i > start) return input.acceptTokenTo(terms.text, row.from + i)
        return input.acceptTokenTo(term, row.from + pattern.lastIndex)
      }
    }
    input.acceptTokenTo(terms.text, row.from + s.length)
  },
  { contextual: true },
)
