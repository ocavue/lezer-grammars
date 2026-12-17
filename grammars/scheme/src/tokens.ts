import type { Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

const forms = new Set([
  'and',
  'begin',
  'case',
  'case-lambda',
  'cond',
  'cond-expand',
  'define',
  'define-library',
  'define-record-type',
  'define-syntax',
  'define-values',
  'delay',
  'delay-force',
  'do',
  'else',
  'export',
  'guard',
  'if',
  'import',
  'include',
  'include-ci',
  'include-library-declarations',
  'lambda',
  'let',
  'let*',
  'letrec',
  'letrec*',
  'let-syntax',
  'letrec-syntax',
  'let-values',
  'let*-values',
  'or',
  'parameterize',
  'quasiquote',
  'quote',
  'set!',
  'syntax-error',
  'syntax-rules',
  'unless',
  'unquote',
  'unquote-splicing',
  'when',
])

const magnitude = /^(?:inf\.0|nan\.0|\d+\/\d+|(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)$/i

function specialNumber(text: string): boolean {
  if (/^[+-]i$/i.test(text)) return true
  if (!/^[+-](?:inf|nan)\.0/i.test(text)) return false
  const tail = text.slice(6)
  if (!tail || /^i$/i.test(tail)) return true
  if (tail.startsWith('@')) return magnitude.test(tail.slice(1).replace(/^[+-]/, ''))
  return /^[+-].*i$/i.test(tail) && (tail.length === 2 || magnitude.test(tail.slice(1, -1)))
}

export function classify(value: unknown, context: unknown): number {
  if (specialNumber(String(value))) return terms.specialNumber
  if (!(context as Stack).canShift(terms.Operator)) return -1
  return forms.has(String(value)) ? terms.SpecialForm : terms.Operator
}
