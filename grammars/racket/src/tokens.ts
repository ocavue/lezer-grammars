import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { BAR, HASH, LESS, LF, CR } from './unicode.ts'

function line(input: InputStream): string {
  let value = ''
  while (input.next >= 0 && input.next !== LF && input.next !== CR) {
    value += String.fromCharCode(input.next)
    input.advance()
  }
  return value
}

export const multiline: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== HASH) return
  const next = input.advance()
  if (next === BAR) {
    let depth = 1
    input.advance()
    while (input.peek(0) >= 0) {
      const current = input.peek(0)
      const after = input.advance()
      if (current === HASH && after === BAR) {
        depth++
        input.advance()
      } else if (current === BAR && after === HASH) {
        input.advance()
        if (--depth === 0) {
          input.acceptToken(terms.BlockComment)
          return
        }
      }
    }
    input.acceptToken(terms.UnclosedComment)
  } else if (next === LESS && input.advance() === LESS) {
    input.advance()
    const marker = line(input)
    while (input.peek(0) >= 0) {
      if (input.peek(0) === CR && input.peek(1) === LF) input.advance()
      input.advance()
      if (line(input) === marker) {
        input.acceptToken(terms.HereString)
        return
      }
    }
    input.acceptToken(terms.UnclosedHereString)
  }
})

const special = new Set([
  'define',
  'define-values',
  'define-syntax',
  'define-syntax-rule',
  'define-syntaxes',
  'struct',
  'lambda',
  'λ',
  'case-lambda',
  'let',
  'let*',
  'letrec',
  'let-values',
  'if',
  'cond',
  'case',
  'else',
  'and',
  'or',
  'when',
  'unless',
  'begin',
  'begin0',
  'module',
  'module+',
  'module*',
  'require',
  'provide',
  'set!',
  'quote',
  'quasiquote',
  'syntax',
  'syntax-case',
  'syntax-rules',
  'match',
  'for',
  'for*',
  'for/list',
  'for/fold',
])

const real = /^(?:(?:\d+\/\d+|\d+(?:\.\d*)?|\.\d+)(?:[esfdlt][+-]?\d+)?|inf\.[0ft]|nan\.[0ft])$/i

function signed(text: string): boolean {
  return /^[+-]/.test(text) ? real.test(text.slice(1)) : /^\d|^\./.test(text) && real.test(text)
}

function numeric(text: string): boolean {
  if (signed(text)) return true
  const polar = text.indexOf('@')
  if (polar >= 0) return signed(text.slice(0, polar)) && signed(text.slice(polar + 1))
  if (!/i$/i.test(text)) return false
  const separator = text.slice(1).search(/(?<![esfdlt])[+-]/i)
  const split = separator < 0 ? 0 : separator + 1
  return (
    (split === 0 ? /^[+-]/.test(text) : signed(text.slice(0, split))) &&
    (split === text.length - 2 || real.test(text.slice(split + 1, -1)))
  )
}

export function classify(value: unknown, context: unknown): number {
  const text = String(value)
  if (text === '.') return terms.Dot
  if (numeric(text)) return terms.Number
  if ((context as Stack).canShift(terms.Operator))
    return special.has(text) ? terms.SpecialForm : terms.Operator
  return -1
}
