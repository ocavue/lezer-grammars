import { ContextTracker, ExternalTokenizer, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { OPEN, CLOSE, STAR, NBSP } from './unicode.ts'

const keywords = new Map<string, number>([
  ['on', terms.On],
  ['to', terms.To],
  ['tell', terms.Tell],
  ['if', terms.If],
  ['then', terms.Then],
  ['else', terms.Else],
  ['repeat', terms.Repeat],
  ['try', terms.Try],
  ['script', terms.ScriptKeyword],
  ['considering', terms.Attribute],
  ['ignoring', terms.Attribute],
  ['with', terms.With],
  ['using', terms.Using],
  ['end', terms.End],
  ['set', terms.Set],
  ['copy', terms.Copy],
  ['return', terms.Return],
  ['property', terms.PropertyKeyword],
  ['prop', terms.PropertyKeyword],
  ['global', terms.Scope],
  ['local', terms.Scope],
  ['exit', terms.Exit],
  ['true', terms.Boolean],
  ['false', terms.Boolean],
])
for (const word of 'the a an of in from for by until while times through thru given into as whose where every some first last middle beginning before after without use continue next timeout transaction terms seconds'.split(
  ' ',
))
  keywords.set(word, terms.Keyword)
for (const word of 'it its me my result pi space tab linefeed quote minutes hours days weeks'.split(
  ' ',
))
  keywords.set(word, terms.Constant)
for (const word of 'application app count get log error display dialog choose file folder text string integer real list record date number item contents length name class id run open quit activate'.split(
  ' ',
))
  keywords.set(word, terms.Builtin)

export function specialize(value: unknown, stack: unknown): number {
  const word = String(value).toLowerCase()
  const term = keywords.get(word)
  if (term === undefined) return -1
  const state = stack as Stack
  if (word === 'error' && state.canShift(terms.ErrorKeyword)) return terms.ErrorKeyword
  if (state.canShift(term)) return term
  if (word === 'return') return terms.Constant
  return state.canShift(terms.Keyword) ? terms.Keyword : -1
}

const phrases = new Map<string, number>([['missing value', terms.MissingValue]])
const relations = ['greater than', 'less than'].flatMap((base) => [
  base,
  `${base} or equal`,
  `${base} or equal to`,
])
for (const relation of relations) phrases.set(relation, terms.WordOperator)
const comparisons = [...relations, 'equal', 'equal to', 'contained by', 'contained in', 'in']
for (const prefix of ['is', "isn't", 'is not']) {
  phrases.set(prefix, terms.WordOperator)
  for (const comparison of comparisons) phrases.set(`${prefix} ${comparison}`, terms.WordOperator)
}
for (const prefix of ["doesn't", 'does not']) {
  for (const verb of [
    'equal',
    'come before',
    'come after',
    'contain',
    'start with',
    'begin with',
    'end with',
  ])
    phrases.set(`${prefix} ${verb}`, terms.WordOperator)
}
for (const word of [
  'contain',
  'contains',
  'equal to',
  'equals',
  'comes before',
  'comes after',
  'start with',
  'starts with',
  'begin with',
  'begins with',
  'end with',
  'ends with',
  'and',
  'or',
  'not',
  'div',
  'mod',
])
  phrases.set(word, terms.WordOperator)

const prefixes = new Set<string>()
for (const phrase of phrases.keys()) {
  for (let i = 1; i < phrase.length; i++) prefixes.add(phrase.slice(0, i))
}

export const special: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === OPEN && input.peek(1) === STAR) {
      input.advance(2)
      let depth = 1
      while (input.peek(0) >= 0) {
        const ch = input.peek(0)
        const next = input.peek(1)
        if (ch === OPEN && next === STAR) {
          depth++
          input.advance(2)
        } else if (ch === STAR && next === CLOSE) {
          input.advance(2)
          if (--depth === 0) break
        } else input.advance()
      }
      input.acceptToken(terms.BlockComment)
      return
    }
    let phrase = ''
    let best = -1
    let length = 0
    for (let i = 0; ; i++) {
      const char = String.fromCharCode(input.peek(i)).toLowerCase()
      const space = char === ' ' || char === '\t' || input.peek(i) === NBSP
      if (!/[\w\u{C0}-\u{D6}\u{D8}-\u{F6}\u{F8}-\u{1FFF}]/u.test(char)) {
        const term = phrases.get(phrase)
        if (term !== undefined && stack.canShift(term)) {
          best = term
          length = i
        }
      }
      if (space && phrase.endsWith(' ')) continue
      phrase += space ? ' ' : char
      if (!prefixes.has(phrase) && !phrases.has(phrase)) break
    }
    if (best >= 0) input.acceptToken(best, length)
  },
  { contextual: true },
)

export const nesting: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  reduce(depth, term) {
    if (term === terms.bodyStart) return depth + 1
    return term === terms.body || term === terms.tryBody ? depth - 1 : depth
  },
  reuse(depth, node) {
    return node.type.id === terms.bodyStart ? depth + 1 : depth
  },
  hash: (depth) => depth * 0x10000,
})
