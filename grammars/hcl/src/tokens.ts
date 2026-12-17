import { trackNestingWith, type Nested } from '@lezer-grammars/nesting'
import type { InputStream } from '@lezer/lr'
import { type ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  BRACE_OPEN,
  CARRIAGE_RETURN,
  DASH,
  DIGIT_NINE,
  DIGIT_ZERO,
  DOLLAR,
  DOUBLE_QUOTE,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_F,
  LOWERCASE_U,
  LOWERCASE_Z,
  NEWLINE,
  NO_BREAK_SPACE,
  PERCENT,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_F,
  UPPERCASE_U,
  UPPERCASE_Z,
} from './unicode.ts'

interface Frame {
  heredoc: string | null
  parent: Frame | null
  hash: number
}

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isBreak(char: number): boolean {
  return char === NEWLINE || char === CARRIAGE_RETURN || char < 0
}

function isInlineSpace(char: number): boolean {
  return char === SPACE || char === TAB
}

function isIdentifierStart(char: number): boolean {
  return (
    (char >= LOWERCASE_A && char <= LOWERCASE_Z) ||
    (char >= UPPERCASE_A && char <= UPPERCASE_Z) ||
    char === UNDERSCORE ||
    char >= NO_BREAK_SPACE
  )
}

function isIdentifierPart(char: number): boolean {
  return isIdentifierStart(char) || (char >= DIGIT_ZERO && char <= DIGIT_NINE) || char === DASH
}

function push(parent: Frame | null, heredoc: string | null): Frame {
  let hash = parent ? parent.hash : 0
  for (const char of `${heredoc ?? '"'}\n`) hash = (hash * 31 + char.codePointAt(0)!) % 0x7fffffff
  return { heredoc, parent, hash }
}

function readHeredocName(input: InputStream): string {
  let offset = 2
  if (peek(input, offset) === DASH) offset++
  let name = ''
  while (isIdentifierPart(peek(input, offset))) name += String.fromCodePoint(peek(input, offset++))
  return name
}

export const trackTemplate: ContextTracker<Nested<Frame | null>> = trackNestingWith<Frame | null>(
  { openers: ['(', '[', '{', '%{', '${'], closers: [')', ']', '}'] },
  {
    start: null,
    shift: (context, term, _stack, input) => {
      if (term === terms.stringStart)
        return push(context, peek(input, 0) === DOUBLE_QUOTE ? null : '')
      if (term === terms.HeredocStart) {
        return push(context, heredocStartLength(input) > 0 ? readHeredocName(input) : '')
      }
      return context
    },
    reduce: (context, term) => {
      if ((term === terms.String || term === terms.Heredoc) && context) return context.parent
      return context
    },
    hash: (context) => (context ? context.hash : 0),
  },
)

const contextual = { contextual: true }

export const newlineTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  let length = 0
  if (input.next === CARRIAGE_RETURN && peek(input, 1) === NEWLINE) length = 2
  else if (input.next === NEWLINE) length = 1
  if (length && stack.canShift(terms.newline)) input.acceptToken(terms.newline, length)
}, contextual)

function heredocStartLength(input: InputStream): number {
  if (peek(input, 0) !== LESS_THAN || peek(input, 1) !== LESS_THAN) return 0
  let offset = 2
  if (peek(input, offset) === DASH) offset++
  if (!isIdentifierStart(peek(input, offset))) return 0
  while (isIdentifierPart(peek(input, offset))) offset++
  while (isInlineSpace(peek(input, offset))) offset++
  if (peek(input, offset) === CARRIAGE_RETURN && peek(input, offset + 1) === NEWLINE) offset++
  if (peek(input, offset) === NEWLINE) return offset + 1
  while (!isBreak(peek(input, offset))) offset++
  return -offset
}

export const startTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (input.next === DOUBLE_QUOTE && stack.canShift(terms.stringStart)) {
    return input.acceptToken(terms.stringStart, 1)
  }
  if (!stack.canShift(terms.HeredocStart)) return
  const length = Math.abs(heredocStartLength(input))
  if (length > 0) input.acceptToken(terms.HeredocStart, length)
}, contextual)

function heredocEndLength(input: InputStream, offset: number, name: string): number {
  if (offset > 0 ? peek(input, offset - 1) !== NEWLINE : peek(input, -1) !== NEWLINE) return -1
  let end = offset
  while (isInlineSpace(peek(input, end))) end++
  for (let index = 0; index < name.length; index++, end++) {
    if (peek(input, end) !== name.charCodeAt(index)) return -1
  }
  let after = end
  while (isInlineSpace(peek(input, after))) after++
  return isBreak(peek(input, after)) ? end : -1
}

const directives = new Map<string, number>([
  ['if', terms.ifOpen],
  ['else', terms.elseOpen],
  ['endif', terms.endifOpen],
  ['for', terms.forOpen],
  ['endfor', terms.endforOpen],
])

function readDirective(input: InputStream): number {
  let offset = 2
  if (peek(input, offset) === TILDE) offset++
  while (isInlineSpace(peek(input, offset))) offset++
  let word = ''
  while (isIdentifierPart(peek(input, offset))) word += String.fromCodePoint(peek(input, offset++))
  return directives.get(word) ?? -1
}

function isHex(char: number): boolean {
  return (
    (char >= DIGIT_ZERO && char <= DIGIT_NINE) ||
    (char >= LOWERCASE_A && char <= LOWERCASE_F) ||
    (char >= UPPERCASE_A && char <= UPPERCASE_F)
  )
}

function escapeLength(input: InputStream, quoted: boolean): number {
  const first = peek(input, 0)
  const second = peek(input, 1)
  if (
    (first === DOLLAR || first === PERCENT) &&
    second === first &&
    peek(input, 2) === BRACE_OPEN
  ) {
    return 3
  }
  if (!quoted || first !== BACKSLASH || isBreak(second)) return 0
  const digits = second === LOWERCASE_U ? 4 : second === UPPERCASE_U ? 8 : 0
  let length = 2
  while (length < digits + 2 && isHex(peek(input, length))) length++
  return length
}

function isTemplateStart(input: InputStream, offset: number): boolean {
  const char = peek(input, offset)
  return (char === DOLLAR || char === PERCENT) && peek(input, offset + 1) === BRACE_OPEN
}

export const templateTokenizer: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  const frame = (stack.context as Nested<Frame | null>).value
  if (!frame || !stack.canShift(terms.TemplateContent)) return
  const name = frame.heredoc
  if (name === '') return
  const quoted = name === null
  if (input.next < 0) return
  if (quoted && input.next === DOUBLE_QUOTE) return input.acceptToken(terms.stringEnd, 1)
  if (!quoted) {
    const end = heredocEndLength(input, 0, name)
    if (end >= 0) return input.acceptToken(terms.HeredocEnd, end)
  }
  const escape = escapeLength(input, quoted)
  if (escape) return input.acceptToken(terms.Escape, escape)
  if (isTemplateStart(input, 0)) {
    if (input.next === DOLLAR) return
    const term = readDirective(input)
    if (term >= 0) return input.acceptToken(term, 2)
  }
  let offset = 0
  while (true) {
    const char = peek(input, offset)
    if (char < 0) break
    if (quoted && (isBreak(char) || char === DOUBLE_QUOTE || char === BACKSLASH)) break
    if (offset > 0 && (isTemplateStart(input, offset) || escapeAt(input, offset))) break
    if (!quoted && offset > 0 && peek(input, offset - 1) === NEWLINE) {
      if (heredocEndLength(input, offset, name) >= 0) break
    }
    offset++
  }
  if (offset > 0) input.acceptToken(terms.TemplateContent, offset)
}, contextual)

function escapeAt(input: InputStream, offset: number): boolean {
  const char = peek(input, offset)
  return (
    (char === DOLLAR || char === PERCENT) &&
    peek(input, offset + 1) === char &&
    peek(input, offset + 2) === BRACE_OPEN
  )
}
