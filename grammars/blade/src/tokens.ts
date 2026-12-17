import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AT,
  BRACE,
  END_BRACE,
  OPEN,
  CLOSE,
  QUOTE,
  DOUBLE_QUOTE,
  BACKTICK,
  BACKSLASH,
} from './unicode.ts'

function matches(input: InputStream, value: string, offset = 0) {
  for (let i = 0; i < value.length; i++)
    if (input.peek(offset + i) !== value.charCodeAt(i)) return false
  return true
}

function atEnd(input: InputStream, end: string) {
  return matches(input, end) && (end !== '@endphp' || !word.test(char(input, end.length)))
}

function templateBoundary(input: InputStream) {
  if (input.next === BRACE) return matches(input, '{{') || matches(input, '{!!')
  if (input.next !== AT) return false
  if (input.peek(1) === AT || input.peek(1) === BRACE) return true
  const name = directive(input)
  return name === 'php' || name === 'verbatim'
}

function scan(input: InputStream, end: string, mode: 'php' | 'literal' | 'probe' = 'php') {
  const echo = end === '}}' || end === '!!}'
  let recovery = -1
  let depth = 0
  let quote = 0
  let comment = ''
  while (input.next >= 0) {
    const c = input.next
    if (
      echo &&
      !depth &&
      !comment &&
      recovery < 0 &&
      c === AT &&
      lineStart(input) &&
      letter.test(char(input, 1))
    ) {
      const after = horizontalSpace(input, directive(input).length + 1)
      if (
        input.peek(after) < 0 ||
        input.peek(after) === OPEN ||
        matches(input, '\n', after) ||
        matches(input, '\r', after)
      )
        recovery = input.pos
    }
    if (mode === 'literal') {
      if (matches(input, end)) break
    } else if (comment) {
      if (matches(input, comment)) {
        input.advance(comment.length)
        comment = ''
        continue
      }
    } else if (quote) {
      if (end !== '@endphp' && matches(input, '\n')) {
        const next = horizontalSpace(input, 1)
        if (matches(input, '{{', next) || matches(input, '{!!', next)) break
      }
      if (c === BACKSLASH && input.peek(1) >= 0) {
        input.advance(2)
        continue
      }
      if (c === quote) quote = 0
    } else if (!depth && atEnd(input, end)) return 0
    else if (mode === 'probe' && templateBoundary(input)) break
    else if (c === QUOTE || c === DOUBLE_QUOTE || c === BACKTICK) quote = c
    else if (matches(input, '/*')) {
      comment = '*/'
      input.advance(2)
      continue
    } else if (matches(input, '//') || (matches(input, '#') && !matches(input, '#[')))
      comment = '\n'
    else if (c === OPEN || c === BRACE) {
      if (end !== '@endphp' && (matches(input, '{{') || matches(input, '{!!'))) break
      depth++
    } else if (depth && (c === CLOSE || c === END_BRACE)) depth--
    input.advance()
  }
  return recovery < 0 ? 0 : recovery - input.pos
}

const bodies = [
  [terms.Expression, terms.EchoClose, '}}'],
  [terms.RawExpression, terms.RawClose, '!!}'],
  [terms.Arguments, terms.CloseParen, ')'],
  [terms.Code, terms.PhpEnd, '@endphp'],
  [terms.Literal, terms.VerbatimEnd, '@endverbatim'],
] as const
export const content: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    for (const [body, close, end] of bodies) {
      const start = input.pos
      if (stack.canShift(close) && atEnd(input, end)) {
        input.acceptToken(close, end.length)
        return
      }
      if (!stack.canShift(body)) continue
      const offset = scan(input, end, body === terms.Literal ? 'literal' : 'php')
      if (input.pos + offset > start) input.acceptToken(body, offset)
      return
    }
  },
  { contextual: true },
)

const blocks = new Set(
  'if unless isset empty auth guest env production hasSection sectionMissing switch for foreach forelse while can cannot canany error session context once pushOnce prependOnce fragment'.split(
    ' ',
  ),
)
const ends = new Set([
  ...Array.from(blocks, (name) => 'end' + name),
  'endPushOnce',
  'endPrependOnce',
])
const word = /\w/
const letter = /[a-z_]/i
const whitespace = /\s/
function char(input: InputStream, offset: number) {
  return String.fromCharCode(input.peek(offset))
}
function horizontalSpace(input: InputStream, offset: number) {
  while (char(input, offset) === ' ' || char(input, offset) === '\t') offset++
  return offset
}
function lineStart(input: InputStream) {
  let offset = -1
  while (char(input, offset) === ' ' || char(input, offset) === '\t') offset--
  return matches(input, '\n', offset) || matches(input, '\r', offset)
}
function spaces(input: InputStream, offset: number) {
  while (whitespace.test(char(input, offset))) offset++
  return offset
}
const cssRules = new Set([
  'media',
  'supports',
  'import',
  'keyframes',
  'layer',
  'container',
  'font',
  'charset',
  'page',
  'theme',
])
function directive(input: InputStream) {
  let name = ''
  for (let i = 1; word.test(char(input, i)); i++) name += char(input, i)
  return name
}
function special(input: InputStream) {
  if (input.next === BRACE) return matches(input, '{{') || matches(input, '{!!')
  if (input.next !== AT) return false
  const name = directive(input)
  if (cssRules.has(name) || char(input, name.length + 1) === '=') return false
  return (
    matches(input, '@@') ||
    matches(input, '@{{') ||
    matches(input, '@{!!') ||
    (!word.test(char(input, -1)) && letter.test(char(input, 1)))
  )
}

function startsPhpBlock(input: InputStream, size: number) {
  const open = horizontalSpace(input, size)
  if (input.peek(open) !== OPEN) return true
  input.advance(open)
  scan(input, '@endphp', 'probe')
  return atEnd(input, '@endphp')
}

export const markup: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.OpenParen)) {
      const n = spaces(input, 0)
      if (input.peek(n) === OPEN) {
        input.acceptToken(n ? terms.space : terms.OpenParen, n || 1)
        return
      }
    }
    if (!special(input)) {
      const start = input.pos
      while (input.next >= 0 && !special(input)) input.advance()
      if (input.pos > start) input.acceptToken(terms.Text)
    } else if (matches(input, '{{--')) {
      input.advance(4)
      scan(input, '--}}', 'literal')
      if (input.next >= 0) input.advance(4)
      input.acceptToken(terms.Comment)
    } else if (matches(input, '{{')) input.acceptToken(terms.EchoOpen, 2)
    else if (matches(input, '{!!')) input.acceptToken(terms.RawOpen, 3)
    else if (matches(input, '@@')) input.acceptToken(terms.Escape, 2)
    else if (input.peek(1) === BRACE) {
      const raw = matches(input, '@{!!')
      input.advance(raw ? 4 : 3)
      scan(input, raw ? '!!}' : '}}', 'literal')
      if (input.next >= 0) input.advance(raw ? 3 : 2)
      input.acceptToken(terms.Escape)
    } else {
      const name = directive(input)
      const size = name.length + 1
      if (name === 'php') {
        const end = input.pos + size
        input.acceptTokenTo(startsPhpBlock(input, size) ? terms.PhpStart : terms.DirectiveName, end)
        return
      }
      let term = terms.DirectiveName
      if (name === 'verbatim') term = terms.VerbatimStart
      else if (blocks.has(name) && (name !== 'empty' || input.peek(spaces(input, size)) === OPEN))
        term = terms.BlockStart
      else if (ends.has(name)) term = terms.BlockEnd
      input.acceptToken(term, size)
    }
  },
  { contextual: true },
)
