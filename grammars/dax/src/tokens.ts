import * as terms from './parser.gen.terms.ts'

const keywords = new Map<string, number>([
  ['FUNCTION', terms.FunctionKeyword],
  ['DEFINE', terms.Define],
  ['MEASURE', terms.Measure],
  ['COLUMN', terms.Column],
  ['TABLE', terms.Table],
  ['EVALUATE', terms.Evaluate],
  ['ORDER', terms.Order],
  ['BY', terms.By],
  ['START', terms.Start],
  ['AT', terms.At],
  ['ASC', terms.Direction],
  ['DESC', terms.Direction],
  ['VAR', terms.Var],
  ['RETURN', terms.Return],
  ['IN', terms.In],
  ['NOT', terms.Not],
  ['TRUE', terms.Boolean],
  ['FALSE', terms.Boolean],
])

export function keyword(value: unknown, _stack: unknown): number {
  return keywords.get(String(value).toUpperCase()) ?? -1
}
