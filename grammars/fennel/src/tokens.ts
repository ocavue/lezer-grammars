import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BANG,
  BRACE_CLOSE,
  BRACKET_CLOSE,
  CARRIAGE_RETURN,
  FORM_FEED,
  HASH,
  NEWLINE,
  PAREN_CLOSE,
  SEMICOLON,
  SPACE,
  TAB,
  VERTICAL_TAB,
} from './unicode.ts'

const hashEnds = new Set([
  -1,
  SPACE,
  TAB,
  NEWLINE,
  CARRIAGE_RETURN,
  VERTICAL_TAB,
  FORM_FEED,
  PAREN_CLOSE,
  BRACKET_CLOSE,
  BRACE_CLOSE,
  SEMICOLON,
])

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

export const hashToken: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (peek(input, 0) !== HASH) return
  const next = peek(input, 1)
  if (hashEnds.has(next)) return
  if (next === BANG && input.peek(-1) < 0) return
  input.acceptToken(terms.hashPrefix, 1)
})

const fnKeywords = new Set(['fn', 'lambda', 'λ', 'macro'])

const defKeywords = new Set(['local', 'var', 'global'])

const specialKeywords = new Set([
  '#',
  '->',
  '->>',
  '-?>',
  '-?>>',
  '.',
  '..',
  ':',
  '?.',
  'accumulate',
  'and',
  'case',
  'case-try',
  'collect',
  'comment',
  'do',
  'doto',
  'each',
  'eval-compiler',
  'faccumulate',
  'fcollect',
  'for',
  'icollect',
  'if',
  'import-macros',
  'include',
  'length',
  'let',
  'lua',
  'macros',
  'match',
  'match-try',
  'not',
  'or',
  'partial',
  'pick-args',
  'pick-values',
  'quote',
  'require-macros',
  'set',
  'tset',
  'values',
  'when',
  'while',
  'with-open',
])

const specialNumber = /^[+-]?\.(?:inf|nan)$/

const hashArg = /^\$(?:[1-9]|\.\.\.)?$/

export function specializeSymbol(value: unknown, stack: unknown): number {
  const text = String(value)
  const shift = (term: number) => (stack as Stack).canShift(term)
  if (text === 'nil') return terms.Nil
  if (text === 'true') return terms.trueKeyword
  if (text === 'false') return terms.falseKeyword
  if (specialNumber.test(text)) return terms.specialNumber
  if (text === '...') return terms.VarArgs
  if (hashArg.test(text)) return terms.HashArg
  if (shift(terms.DefName)) return terms.DefName
  if (fnKeywords.has(text) && shift(terms.FnKeyword)) return terms.FnKeyword
  if (defKeywords.has(text) && shift(terms.DefKeyword)) return terms.DefKeyword
  if (specialKeywords.has(text) && shift(terms.SpecialKeyword)) return terms.SpecialKeyword
  if (shift(terms.Operator)) return terms.Operator
  return -1
}
