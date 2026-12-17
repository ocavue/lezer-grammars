import type { InputStream } from '@lezer/lr'

import { char, extendedEnd, identifierEnd, startsWord, symbol, text } from './scan.ts'
import {
  ATOM,
  COMMA,
  ELLIPSIS,
  EQUALS,
  FIRST_NON_ASCII,
  HYPER_CLOSE,
  HYPER_OPEN,
  TWO_DOTS,
} from './unicode.ts'

const MAX_OPERATOR_CHARS = 5
const MAX_OPERATOR_DEPTH = 4

const infixWords = new Set(
  (
    'x xx eq ne lt gt le ge cmp leg coll unicmp before after and or xor andthen orelse notandthen ' +
    'div mod gcd lcm min max minmax but does o ff fff eqv X Z'
  ).split(' '),
)

const symbols = new Set(
  (
    '** * / % %% +& +< +> ~& ~< ~> ?& + - +| +^ ~| ~^ ?| ?^ ~ & | ^ && || ^^ // ' +
    '.. ^.. ..^ ^..^ ... ^... ...^ ^...^ <=> == != === !== !=== =:= !=:= ~~ !~~ =~= < <= > >= => = := ::= ' +
    '?? !! ==> <== ==>> <<== ⚛= ⚛+= ⚛-= . ^ff ^fff ^ff^ ^fff^'
  )
    .replaceAll('⚛', ATOM)
    .split(' '),
)
for (const range of [TWO_DOTS, ELLIPSIS]) {
  for (const operator of [range, `^${range}`, `${range}^`, `^${range}^`]) symbols.add(operator)
}

const assignable = /^(?:[-+*/%~|&^]|\*\*|%%|\/\/|\|\||&&|\^\^|[+~?][&|^]|[+~][<>])$/
const setOperator = /^\((?:elem|cont|[-|&^+.<>]|[<>]=|==|<\+|>\+)\)/
const unicodeOperator = /[\p{Sm}\p{So}\p{Sc}\p{Sk}\p{Po}\p{Pd}]/u

function isHyper(input: InputStream, i: number): number {
  const next = char(input, i)
  if (next === HYPER_OPEN || next === HYPER_CLOSE) return 1
  return /^(?:<<|>>)$/.test(text(input, i, i + 2)) ? 2 : 0
}

function withAssignment(input: InputStream, end: number): number {
  if (input.peek(end) !== EQUALS || /[=>~:]/.test(char(input, end + 1))) return end
  return end + 1
}

function wordEnd(input: InputStream, start: number, depth: number): number {
  const end = identifierEnd(input, start)
  if (end === start) return start
  const word = text(input, start, end)
  const base = word.replace(/^[RXZS]+(?=.)/, '')
  if (infixWords.has(base) && base !== word) return withAssignment(input, end)
  if (/^[RXZS]+$/.test(word)) {
    const nested = input.peek(end) === COMMA ? end + 1 : symbolEnd(input, end, depth + 1, true)
    if (nested > end) return nested
  }
  if (!infixWords.has(word)) return start
  if ((word === 'ff' || word === 'fff') && char(input, end) === '^') return end + 1
  return withAssignment(input, end)
}

function bracketEnd(input: InputStream, start: number, depth: number): number {
  if (depth > MAX_OPERATOR_DEPTH || char(input, start) !== '[') return start
  let i = start + 1
  if (char(input, i) === '\\') i++
  let end = i
  if (char(input, i) === '[') end = bracketEnd(input, i, depth + 1)
  else if (char(input, i) === '&') {
    end = extendedEnd(input, i + 1, false)
    if (end === i + 1) end = operatorEnd(input, i, depth + 1)
  } else if (char(input, i) === ',') end = i + 1
  else end = operatorEnd(input, i, depth + 1)
  return end > i && char(input, end) === ']' ? end + 1 : start
}

/**
 * The end of a hyper operator after its first marker, or 0.
 */
function hyperEnd(input: InputStream, start: number, depth: number): number {
  const word = identifierEnd(input, start)
  const ends = [word > start ? word : operatorEnd(input, start, depth + 1)]
  let base = start
  while (/[RXZS!]/.test(char(input, base))) base++
  if (input.peek(base) === COMMA) ends.push(base + 1)
  for (let length = MAX_OPERATOR_CHARS; length > 0; length--) {
    if (symbols.has(text(input, base, base + length))) ends.push(base + length)
  }
  for (const end of ends) {
    const close = end > start ? isHyper(input, end) : 0
    if (close > 0) return end + close
  }
  return 0
}

function symbolEnd(input: InputStream, start: number, depth: number, isMeta: boolean): number {
  if (depth > MAX_OPERATOR_DEPTH) return start
  const first = char(input, start)
  if (first === '[') {
    const end = bracketEnd(input, start, depth)
    return end > start ? withAssignment(input, end) : start
  }
  if (first === '(') {
    const match = setOperator.exec(text(input, start, start + 6))
    return match ? withAssignment(input, start + match[0].length) : start
  }
  if (first === '!' && !/[=!]/.test(char(input, start + 1))) {
    const end = operatorEnd(input, start + 1, depth + 1)
    return end > start + 1 ? end : start
  }
  const hyper = isHyper(input, start)
  if (hyper > 0) {
    if (text(input, start, start + 4) === '<<==') return start + 4
    return hyperEnd(input, start + hyper, depth) || start
  }
  for (let length = MAX_OPERATOR_CHARS; length > 0; length--) {
    const operator = text(input, start, start + length)
    if (operator.length < length || !symbols.has(operator)) continue
    if (operator === '.' && isMeta) return start
    return assignable.test(operator) ? withAssignment(input, start + length) : start + length
  }
  const next = symbol(input, start)
  if (next < FIRST_NON_ASCII || !unicodeOperator.test(next)) return start
  return withAssignment(input, start + next.length)
}

function operatorEnd(input: InputStream, start: number, depth: number): number {
  return startsWord(input, start)
    ? wordEnd(input, start, depth)
    : symbolEnd(input, start, depth, false)
}

/**
 * The end of an infix operator, or the start offset.
 */
export function infixEnd(input: InputStream, start: number): number {
  return operatorEnd(input, start, 0)
}

/**
 * The end of a word operator, such as `eq`, `Z~`, or `min=`, or the start offset.
 */
export function infixWordEnd(input: InputStream, start: number): number {
  return wordEnd(input, start, 0)
}

/**
 * The end of an infix operator in brackets, such as `[+]`, `[R-]`, or `[&min]`, or the start offset.
 */
export function bracketInfixEnd(input: InputStream, start: number): number {
  return bracketEnd(input, start, 0)
}
