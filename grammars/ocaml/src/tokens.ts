import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  HASH,
  NEWLINE,
  APOSTROPHE,
  OPEN,
  CLOSE,
  STAR,
  QUOTE,
  ESCAPE,
  BRACE,
  END_BRACE,
  BAR,
  BRACKET,
} from './unicode.ts'

function char(input: InputStream, offset: number): string {
  return String.fromCharCode(input.peek(offset))
}

function quoted(input: InputStream): boolean {
  let start = 1
  if (char(input, start) === '%') {
    start++
    if (char(input, start) === '%') start++
    while (/[\w'.]/.test(char(input, start))) start++
    while (/[ \t]/.test(char(input, start))) start++
  }
  let end = start
  while (/[a-z_]/.test(char(input, end))) end++
  if (input.peek(end) !== BAR) return false
  const delimiter = Array.from({ length: end - start }, (_, i) => input.peek(start + i))
  const length = delimiter.length + 1
  input.advance(end + 1)
  while (input.next >= 0) {
    if (
      input.next === BAR &&
      input.peek(length) === END_BRACE &&
      delimiter.every((c, i) => input.peek(i + 1) === c)
    ) {
      input.advance(length + 1)
      break
    }
    input.advance()
  }
  return true
}

function letAt(input: InputStream, offset: number): boolean {
  return (
    char(input, offset) === 'l' &&
    char(input, offset + 1) === 'e' &&
    char(input, offset + 2) === 't' &&
    /\s/.test(char(input, offset + 3))
  )
}

function startsDeclaration(input: InputStream): boolean {
  if (!letAt(input, 0)) return false
  let before = -1
  while (before > -24 && /\s/.test(char(input, before))) before--
  if (char(input, before) !== '=') return false
  let line = ''
  for (let i = 0; i < 256 && input.peek(i) >= 0; i++) {
    if (input.peek(i) === NEWLINE) {
      if (!letAt(input, i + 1)) return false
      const binding = line.trimEnd()
      return (
        binding.includes('=') &&
        /[\w')\]}]$/.test(binding) &&
        !/[";{]|\(\*|\b(?:in|let|then|else|do|begin|try|match|with|function|lazy|assert|when|struct|sig|object|of|and|or|mod|land|lor|lxor|lsl|lsr|asr)\b/.test(
          binding.slice(3),
        )
      )
    }
    line += char(input, i)
  }
  return false
}

export const literals: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (startsDeclaration(input)) {
    input.advance(3)
    input.acceptToken(terms.declarationLet)
    return
  }
  if (input.next === HASH && (input.peek(-1) === NEWLINE || input.peek(-1) < 0)) {
    let line = ''
    while (input.peek(line.length) >= 0 && input.peek(line.length) !== NEWLINE)
      line += char(input, line.length)
    if (!/^#(?:!|[ \t]*\d|(?:use|require|install_printer)\b)/.test(line)) return
    input.advance(line.length)
    input.acceptToken(terms.Directive)
    return
  }
  if (input.next === BRACE && quoted(input)) {
    input.acceptToken(terms.QuotedString)
    return
  }
  if (input.peek(0) !== OPEN || input.peek(1) !== STAR) return
  input.advance(2)
  let depth = 1
  while (depth && input.next >= 0) {
    const c = input.peek(0)
    if (c === APOSTROPHE && input.peek(1) === QUOTE && input.peek(2) === APOSTROPHE) {
      input.advance(3)
      continue
    }
    if (c === BRACE && quoted(input)) continue
    input.advance()
    if (c === OPEN && input.next === STAR) {
      depth++
      input.advance()
    } else if (c === STAR && input.next === CLOSE) {
      depth--
      input.advance()
    } else if (c === QUOTE) {
      while (input.next >= 0 && input.next !== QUOTE) {
        if (input.next === ESCAPE && input.peek(1) >= 0) input.advance()
        input.advance()
      }
      if (input.next === QUOTE) input.advance()
    }
  }
  input.acceptToken(terms.Comment)
})

const exact = new Map([
  ['=', terms.Equal],
  [':', terms.Colon],
  ['->', terms.Arrow],
  ['|', terms.Bar],
  ['::', terms.Cons],
  [':=', terms.Assign],
  ['<-', terms.Update],
  ['?', terms.Question],
  ['+', terms.Sign],
  ['-', terms.Sign],
  ['+.', terms.Sign],
  ['-.', terms.Sign],
  ['&&', terms.AndOp],
  ['&', terms.AndOp],
  ['||', terms.OrOp],
  ['!=', terms.Compare],
])

function classify(op: string): number {
  if (op.startsWith('**')) return terms.Power
  switch (op.charAt(0)) {
    case '*':
    case '/':
    case '%':
      return terms.Multiply
    case '+':
    case '-':
      return terms.Add
    case '@':
    case '^':
      return terms.Concat
    case '!':
    case '?':
    case '~':
      return terms.Prefix
    default:
      return terms.Compare
  }
}

export const operators: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === BAR && input.peek(1) === BRACKET) return
  const first = char(input, 0)
  if (!/[!$%&*+/:<=>?@^|~-]/.test(first)) return
  if ((first === '~' || first === '?') && /[a-z_]/.test(char(input, 1))) return
  let op = first
  input.advance()
  while (/[!$%&*+./:<=>?@^|~-]/.test(char(input, 0))) {
    op += char(input, 0)
    input.advance()
  }
  input.acceptToken(exact.get(op) ?? classify(op))
})
