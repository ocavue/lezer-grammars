import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'

const builtins = new Set([
  'and',
  'asort',
  'asorti',
  'atan2',
  'bindtextdomain',
  'close',
  'compl',
  'cos',
  'dcgettext',
  'dcngettext',
  'exp',
  'fflush',
  'gensub',
  'gsub',
  'index',
  'int',
  'isarray',
  'length',
  'log',
  'lshift',
  'match',
  'mktime',
  'or',
  'patsplit',
  'rand',
  'rshift',
  'sin',
  'split',
  'sprintf',
  'sqrt',
  'srand',
  'strftime',
  'strtonum',
  'sub',
  'substr',
  'system',
  'systime',
  'tolower',
  'toupper',
  'typeof',
  'xor',
])

export function specialize(value: unknown, _stack: unknown): number {
  return typeof value === 'string' && builtins.has(value) ? terms.BuiltinName : -1
}

export const delimiters: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const ch = String.fromCharCode(input.next)
    if (input.next === -1 || ch === '}') {
      if (stack.canShift(terms.implicitEnd)) input.acceptToken(terms.implicitEnd)
      return
    }
    if (ch === '(') {
      if (stack.canShift(terms.builtinOpen)) {
        input.acceptToken(terms.builtinOpen, 1)
        return
      }
      if (/\w/.test(String.fromCharCode(input.peek(-1))) && stack.canShift(terms.callOpen)) {
        input.acceptToken(terms.callOpen, 1)
        return
      }
    }
    if (!/[\w.$"(!@]/.test(ch)) return
    const next = String.fromCharCode(input.peek(1))
    if (ch === '!' && (next === '=' || next === '~')) return
    if (ch === 'i' && next === 'n' && !/\w/.test(String.fromCharCode(input.peek(2)))) return
    if (/[a-z_$]/i.test(ch) && stack.canShift(terms.target)) {
      input.acceptToken(terms.target)
      return
    }
    if (stack.canShift(terms.join)) input.acceptToken(terms.join)
  },
  { contextual: true },
)
