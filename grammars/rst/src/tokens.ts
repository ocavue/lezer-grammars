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
  let end = offset
  let quote = ''
  while (input.peek(offset) >= 0) {
    const row = line(input, offset)
    const s = row.value
    if (s.trim()) {
      if (literal && end === offset && width(s) === base && /^[\p{P}\p{S}]/u.test(s.trimStart()))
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

function contentIndent(prefix: string) {
  const s = prefix.trimStart()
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
  [/^:.+?:(?=\s|$)/u, terms.FieldName],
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
      if (match) return accept(term, pad + match[0].length)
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

const patterns: [RegExp, number][] = [
  [/\\./uy, terms.Escape],
  [/\*\*(?!\s).+?(?<!\s)\*\*/uy, terms.Strong],
  [/\*(?![\s*]).+?(?<!\s)\*/uy, terms.Emphasis],
  [/``(?!\s).+?(?<!\s)``/uy, terms.Literal],
  [/`[^`]+`__?/uy, terms.Reference],
  [/(?::[\w.-]+:)?`[^`]+`(?::[\w.-]+:)?/uy, terms.InterpretedText],
  [/\|[^|]+\|_{0,2}/uy, terms.SubstitutionReference],
  [/\[(?:\d+|#[\w.-]*|\*)\]_/uy, terms.FootnoteReference],
  [/\[[\w.-]+\]_/uy, terms.CitationReference],
  [/(?:https?|ftp):\/\/[^\s<>]*[\w/#]/iuy, terms.URL],
  [/[\p{L}\d][\p{L}\d_.-]*__?/uy, terms.Reference],
]

const rows = new WeakMap<
  InputStream,
  { from: number; value: string; literal: number; exhausted: Set<number> }
>()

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
          const base = contentIndent(prefix)
          const stop = body(input, blank.next, base, true)
          if (stop > blank.next) return input.acceptTokenTo(terms.LiteralBlock, input.pos + stop)
        }
      }
      if (i && s[i] !== '\\' && /[\p{L}\d_\\]/u.test(s.charAt(i - 1))) continue
      for (const [pattern, term] of patterns) {
        if (term === terms.Reference && i && /[.-]/u.test(s.charAt(i - 1)) && s.charAt(i) !== '`')
          continue
        if (row.exhausted.has(term)) continue
        pattern.lastIndex = i
        const m = pattern.exec(s)
        if (
          !m &&
          ((term === terms.Emphasis && /^\*(?![\s*])/u.test(s.slice(i))) ||
            (term === terms.Strong && /^\*\*(?!\s)/u.test(s.slice(i))) ||
            (term === terms.Literal && /^``(?!\s)/u.test(s.slice(i))))
        )
          row.exhausted.add(term)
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
