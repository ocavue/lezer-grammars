import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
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
  let length = 1
  while (/[a-z_]/.test(char(input, length))) length++
  if (input.peek(length) !== BAR) return false
  const delimiter = Array.from({ length: length - 1 }, (_, i) => input.peek(i + 1))
  input.advance(length + 1)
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

export const literals: ExternalTokenizer = new ExternalTokenizer((input) => {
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
