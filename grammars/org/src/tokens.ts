import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CR, LF } from './unicode.ts'

function readLine(input: InputStream): string {
  let line = ''
  while (input.next >= 0 && input.next !== CR && input.next !== LF) {
    line += String.fromCharCode(input.next)
    input.advance()
  }
  return line
}

const blocks = [
  [terms.SrcBody, /^\s*#\+end_src\s*$/i],
  [terms.ExampleBody, /^\s*#\+end_example\s*$/i],
  [terms.CommentBody, /^\s*#\+end_comment\s*$/i],
  [terms.ExportBody, /^\s*#\+end_export\s*$/i],
] as const

export const body: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next !== LF && input.next !== CR) return
    for (const [term, end] of blocks) {
      if (!stack.canShift(term)) continue
      const opening = input.pos
      while (input.next >= 0) {
        const before = input.pos
        if (input.next === CR && input.peek(1) === LF) input.advance()
        input.advance()
        const start = input.pos
        const line = readLine(input)
        if (end.test(line)) {
          input.acceptToken(term, start - input.pos)
          return
        }
        if (/^\*+\s/.test(line)) {
          if (before > opening) input.acceptToken(term, before - input.pos)
          return
        }
      }
      input.acceptToken(term)
      return
    }
  },
  { contextual: true },
)

const prefixes: [RegExp, number][] = [
  [/^\*+(?=\s)/, terms.Stars],
  [/^#(?:\s.*)?$/, terms.Comment],
  [/^#\+begin_src(?=\s|$).*/i, terms.SrcBegin],
  [/^#\+begin_example(?=\s|$).*/i, terms.ExampleBegin],
  [/^#\+begin_comment(?=\s|$).*/i, terms.CommentBegin],
  [/^#\+begin_export(?=\s|$).*/i, terms.ExportBegin],
  [/^#\+(?:(?:begin|end)_\S|begin:|end:\s*$).*/i, terms.BlockMarker],
  [/^#\+\S+:/, terms.Key],
  [/^:(?:\s.*)?$/, terms.FixedWidth],
  [/^:[\w@#%+-]+:\s*$/, terms.DrawerMarker],
  [/^:\S+:(?=\s)/, terms.PropertyName],
  [/^(?:SCHEDULED|DEADLINE|CLOSED):/i, terms.PlanningKey],
  [/^CLOCK:/, terms.ClockKey],
  [/^-{5,}\s*$/, terms.HorizontalRule],
  [/^\|-.*/, terms.TableRule],
  [/^\|/, terms.Pipe],
  [/^(?:[-+*]|\d+[.)])(?=\s|$)/, terms.Bullet],
  [/^\[fn:[\w-]+\]/i, terms.FootnoteLabel],
]

const objects: [RegExp, number][] = [
  [/\[\[(?:[^[\]\\]|\\.)+\](?:\[[^[\]]*\])?\]/g, terms.Link],
  [
    /<(?:https?|ftp|mailto|file):[^<>]+>|\b(?:https?|ftp|mailto|file):[^\s<>]*[^\s<>.,;!?)]/gi,
    terms.Link,
  ],
  [/<%%\([^<>]*\)>/g, terms.Timestamp],
  [/<\d{4}-\d\d-\d\d[^<>]*>|\[\d{4}-\d\d-\d\d[^[\]]*\]/g, terms.Timestamp],
  [/<<<[^<>]+>>>|<<[^<>]+>>/g, terms.Target],
  [/\{\{\{[^{}]+\}\}\}/g, terms.Macro],
  [/\[fn:[^[\]]+\]/gi, terms.FootnoteReference],
  [/\[cite[^:[\]]*:[^[\]]+\]/gi, terms.Citation],
  [/\[(?:\d*%|\d*\/\d*)\]/g, terms.StatisticsCookie],
  [/\bsrc_[\w+-]+(?:\[[^[\]]*\])?\{[^{}]*\}/g, terms.InlineSrcBlock],
  [/@@\w+:[^@]*@@/g, terms.ExportSnippet],
  [/\\[a-z]+(?:\{\})?/gi, terms.Entity],
  [/\\\\\s*$/g, terms.LineBreak],
]

const markup: [string, number][] = [
  ['*', terms.Bold],
  ['/', terms.Italic],
  ['_', terms.Underline],
  ['+', terms.StrikeThrough],
  ['~', terms.Code],
  ['=', terms.Verbatim],
]
function emphasis(line: string, matches: [number, number, number][]) {
  for (const [marker, term] of markup) {
    let open = -1
    for (let at = line.indexOf(marker); at >= 0; at = line.indexOf(marker, at + 1)) {
      const before = line.charAt(at - 1)
      const after = line.charAt(at + 1)
      if (open < 0) {
        if ((!before || /[\s('"{-]/.test(before)) && /\S/.test(after)) open = at
      } else if (
        at > open + 1 &&
        /\S/.test(before) &&
        (!after || /[\s.,:!?;)'"}\]-]/.test(after))
      ) {
        matches.push([open, at - open + 1, term])
        open = -1
      }
    }
  }
}

interface Token {
  term: number
  length: number
}

function tokenize(line: string): Map<number, Token> {
  const found = new Map<number, Token>()
  const start = line.length - line.trimStart().length
  const content = line.slice(start)
  let offset = 0
  function emit(at: number, length: number, term: number) {
    if (at > offset) found.set(offset, { term: terms.Text, length: at - offset })
    found.set(at, { term, length })
    offset = at + length
  }
  let prefix = 0
  for (const [pattern, term] of prefixes) {
    if (start && (term === terms.Stars || term === terms.FootnoteLabel)) continue
    const match = pattern.exec(content)
    if (match) {
      prefix = term
      emit(0, start + match[0].length, term)
      break
    }
  }
  if (offset === line.length) return found
  const rules = objects.slice()
  if (prefix === terms.Stars) {
    rules.unshift(
      [/(?<=^\*+\s+)(?:TODO|DONE)(?=\s|$)/g, terms.TodoKeyword],
      [/(?<=^\*+\s+(?:(?:TODO|DONE)\s+)?)\[#[A-Z0-9]\]/g, terms.Priority],
      [/(?<=\s):[\w@#%:]+:(?=\s*$)/g, terms.Tags],
    )
  } else if (prefix === terms.Bullet) {
    rules.unshift([/\[@\w+\]/g, terms.Counter], [/\[[ X-]\]/g, terms.Checkbox])
  } else if (prefix === terms.Pipe) {
    rules.unshift([/\|/g, terms.Pipe])
  } else if (prefix === terms.PlanningKey) {
    rules.unshift([/(?:SCHEDULED|DEADLINE|CLOSED):/gi, terms.PlanningLabel])
  }
  const matches: [number, number, number][] = []
  for (const [pattern, term] of rules) {
    for (const match of line.matchAll(pattern)) matches.push([match.index, match[0].length, term])
  }
  emphasis(line, matches)
  matches.sort((a, b) => a[0] - b[0])
  for (const [at, length, term] of matches) {
    if (at >= offset) emit(at, length, term)
  }
  if (offset < line.length) emit(offset, line.length - offset, terms.Text)
  return found
}

const cache = new WeakMap<InputStream, { start: number; tokens: Map<number, Token> }>()

export const tokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next < 0 || input.next === LF || input.next === CR) return
    const start = input.pos
    const previous = cache.get(input)
    let token = previous?.tokens.get(start - previous.start)
    if (!token) {
      const line = readLine(input)
      const result = tokenize(line)
      cache.set(input, { start, tokens: result })
      token = result.get(0)
    }
    if (!token) return
    const term =
      token.term === terms.BlockMarker && stack.canShift(terms.BlockEnd)
        ? terms.BlockEnd
        : token.term
    input.acceptToken(term, start + token.length - input.pos)
  },
  { contextual: true },
)
