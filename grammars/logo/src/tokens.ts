import * as terms from './parser.gen.terms.ts'

const controls = new Set([
  'repeat',
  'forever',
  'if',
  'ifelse',
  'for',
  'foreach',
  'while',
  'until',
  'stop',
  'output',
  'op',
  'catch',
  'throw',
  'run',
])

export function specialize(value: unknown, _stack: unknown): number {
  const name = String(value).toLowerCase()
  if (name === 'to' || name === '.macro') return terms.To
  if (name === 'end') return terms.End
  return controls.has(name) ? terms.Control : -1
}
