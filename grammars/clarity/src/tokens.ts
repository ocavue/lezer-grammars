import type { Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

const heads = new Map<string, number>([
  ['define-public', terms.functionDefine],
  ['define-private', terms.functionDefine],
  ['define-read-only', terms.functionDefine],
  ['define-constant', terms.nameDefine],
  ['define-fungible-token', terms.nameDefine],
  ['use-trait', terms.nameDefine],
  ['define-data-var', terms.typedDefine],
  ['define-non-fungible-token', terms.typedDefine],
  ['define-map', terms.mapDefine],
  ['define-trait', terms.traitDefine],
  ['impl-trait', terms.plainDefine],
  ['let', terms.letKeyword],
  ['tuple', terms.tupleKeyword],
  ['begin', terms.ControlKeyword],
  ['if', terms.ControlKeyword],
  ['match', terms.ControlKeyword],
  ['asserts!', terms.ControlKeyword],
  ['unwrap!', terms.ControlKeyword],
  ['unwrap-err!', terms.ControlKeyword],
  ['unwrap-panic', terms.ControlKeyword],
  ['unwrap-err-panic', terms.ControlKeyword],
  ['try!', terms.ControlKeyword],
  ['ok', terms.Constructor],
  ['err', terms.Constructor],
  ['some', terms.Constructor],
  ['as-contract', terms.Builtin],
  ['contract-call?', terms.Builtin],
  ['default-to', terms.Builtin],
  ['ft-burn?', terms.Builtin],
  ['ft-get-balance', terms.Builtin],
  ['ft-get-supply', terms.Builtin],
  ['ft-mint?', terms.Builtin],
  ['ft-transfer?', terms.Builtin],
  ['get', terms.Builtin],
  ['is-eq', terms.Builtin],
  ['list', terms.Builtin],
  ['map-delete', terms.Builtin],
  ['map-get?', terms.Builtin],
  ['map-insert', terms.Builtin],
  ['map-set', terms.Builtin],
  ['merge', terms.Builtin],
  ['nft-burn?', terms.Builtin],
  ['nft-get-owner?', terms.Builtin],
  ['nft-mint?', terms.Builtin],
  ['nft-transfer?', terms.Builtin],
  ['print', terms.Builtin],
  ['stx-burn?', terms.Builtin],
  ['stx-get-balance', terms.Builtin],
  ['stx-transfer?', terms.Builtin],
  ['var-get', terms.Builtin],
  ['var-set', terms.Builtin],
])

const values = new Map<string, number>([
  ['true', terms.trueKeyword],
  ['false', terms.falseKeyword],
  ['none', terms.None],
  ['block-height', terms.Keyword],
  ['burn-block-height', terms.Keyword],
  ['chain-id', terms.Keyword],
  ['contract-caller', terms.Keyword],
  ['is-in-mainnet', terms.Keyword],
  ['is-in-regtest', terms.Keyword],
  ['stacks-block-height', terms.Keyword],
  ['stx-liquid-supply', terms.Keyword],
  ['tenure-height', terms.Keyword],
  ['tx-sender', terms.Keyword],
  ['tx-sponsor?', terms.Keyword],
])

export function specializeIdentifier(value: unknown, stack: unknown): number {
  const text = String(value)
  const shift = (term: number) => (stack as Stack).canShift(term)
  for (const term of [
    terms.FunctionName,
    terms.VariableDefinition,
    terms.PropertyName,
    terms.TypeName,
  ]) {
    if (shift(term)) return term
  }
  const head = heads.get(text)
  if (head !== undefined && shift(head)) return head
  if (shift(terms.Callee)) return terms.Callee
  const atom = values.get(text)
  if (atom !== undefined && shift(atom)) return atom
  return -1
}
