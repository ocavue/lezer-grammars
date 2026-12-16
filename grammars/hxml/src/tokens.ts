import * as terms from './parser.gen.terms.ts'

export function specializeArgument(value: unknown, _stack: unknown): number {
  return typeof value === 'string' && value.endsWith('.hxml') ? terms.Include : -1
}
