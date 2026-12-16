import { ExternalTokenizer } from '@lezer/lr'
import type { InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { CARRIAGE_RETURN, EQUALS, EXCLAMATION, HASH, NEWLINE, SPACE, TAB } from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB
}

function isLineEnd(char: number): boolean {
  return char < 0 || char === NEWLINE || char === CARRIAGE_RETURN
}

const commandKeywords = new Set([
  'authorizedkeyscommand',
  'authorizedprincipalscommand',
  'forcecommand',
  'knownhostscommand',
  'localcommand',
  'proxycommand',
  'remotecommand',
])

const argumentCriteria = new Set([
  'address',
  'command',
  'exec',
  'group',
  'host',
  'localaddress',
  'localnetwork',
  'localport',
  'localuser',
  'originalhost',
  'rdomain',
  'tagged',
  'user',
  'version',
])

const flagCriteria = new Set(['all', 'canonical', 'final', 'invalid-user'])

export function specializeKeyword(value: unknown, _stack: unknown): number {
  if (typeof value !== 'string') return -1
  const name = value.toLowerCase()
  if (name === 'host') return terms.hostKeyword
  if (name === 'match') return terms.matchKeyword
  return commandKeywords.has(name) ? terms.commandKeyword : -1
}

export function specializeValue(value: unknown, _stack: unknown): number {
  if (typeof value !== 'string') return -1
  const lower = value.toLowerCase()
  if (lower === 'yes' || lower === 'no') return terms.Boolean
  return /^\d+(?:[smhdw]\d+)*[smhdw]?$/i.test(value) ? terms.Number : -1
}

export function extendCriterion(value: unknown, _stack: unknown): number {
  if (typeof value !== 'string') return -1
  const name = (value.charCodeAt(0) === EXCLAMATION ? value.slice(1) : value).toLowerCase()
  if (argumentCriteria.has(name)) return terms.Criterion
  return flagCriteria.has(name) ? terms.flagCriterion : -1
}

export const commandTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const first = input.next
    if (isSpace(first) || isLineEnd(first) || first === EQUALS) return
    if (!stack.canShift(terms.CommandText)) return
    let end = 0
    for (let offset = 0; !isLineEnd(peek(input, offset)); offset++) {
      if (!isSpace(peek(input, offset))) end = offset + 1
    }
    input.acceptToken(terms.CommandText, end)
  },
  { contextual: true },
)

export const commentTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== HASH) return
  const before = peek(input, -1)
  if (!isSpace(before) && !isLineEnd(before)) return
  let length = 1
  while (!isLineEnd(peek(input, length))) length++
  input.acceptToken(terms.Comment, length)
})

export const concatTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const before = peek(input, -1)
    if (isSpace(before) || isLineEnd(before)) return
    const next = input.next
    if (isSpace(next) || isLineEnd(next)) return
    if (stack.canShift(terms.concat)) input.acceptToken(terms.concat)
  },
  { contextual: true },
)

export const equalsTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === EQUALS && stack.canShift(terms.equals)) input.acceptToken(terms.equals, 1)
  },
  { contextual: true },
)
