import * as terms from './parser.gen.terms.ts'

export function specializeType(value: unknown, _stack: unknown): number {
  const name = String(value).toLowerCase()
  if (name === '@string') return terms.stringType
  if (name === '@preamble') return terms.preambleType
  if (name === '@comment') return terms.commentType
  return -1
}
