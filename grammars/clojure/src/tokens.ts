import type { Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

const specialKeywords = new Set([
  'binding',
  'case',
  'catch',
  'comment',
  'cond',
  'cond->',
  'cond->>',
  'condp',
  'do',
  'doseq',
  'dotimes',
  'doto',
  'finally',
  'fn',
  'fn*',
  'for',
  'if',
  'if-let',
  'if-not',
  'if-some',
  'import',
  'let',
  'letfn',
  'loop',
  'monitor-enter',
  'monitor-exit',
  'new',
  'quote',
  'recur',
  'require',
  'set!',
  'throw',
  'try',
  'var',
  'when',
  'when-first',
  'when-let',
  'when-not',
  'when-some',
  'while',
  '->',
  '->>',
  'as->',
  'some->',
  'some->>',
])

const defKeywords = new Set([
  'def',
  'definline',
  'definterface',
  'defmacro',
  'defmethod',
  'defmulti',
  'defn',
  'defn-',
  'defonce',
  'defprotocol',
  'defrecord',
  'defstruct',
  'deftype',
  'ns',
])

export function specializeSymbol(value: unknown, stack: unknown): number {
  const text = String(value)
  const shift = (term: number) => (stack as Stack).canShift(term)
  if (text === 'nil' && shift(terms.Nil)) return terms.Nil
  if (text === 'true' && shift(terms.trueKeyword)) return terms.trueKeyword
  if (text === 'false' && shift(terms.falseKeyword)) return terms.falseKeyword
  if (shift(terms.DefName)) return terms.DefName
  if (defKeywords.has(text) && shift(terms.DefKeyword)) return terms.DefKeyword
  if (specialKeywords.has(text) && shift(terms.SpecialKeyword)) return terms.SpecialKeyword
  if (shift(terms.Operator)) return terms.Operator
  return -1
}
