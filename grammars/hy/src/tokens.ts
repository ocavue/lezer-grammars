import { ExternalTokenizer, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { HASH, OPEN, CLOSE, QUOTE, BACKSLASH, LEFT_BRACE, RIGHT_BRACE } from './unicode.ts'

const definitions = new Set(['defn', 'defmacro', 'defreader', 'defclass'])
const special = new Set(
  'if when cond do and or not is in for while break continue try except finally else raise with return yield await fn let setv setx del import require assert global nonlocal match case pass quote quasiquote unquote unquote-splice eval-and-compile eval-when-compile export lfor dfor sfor gfor'.split(
    ' ',
  ),
)
const decimal = /^(?:NaN|Inf|(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?)$/
function numeric(text: string) {
  if (/^[+-]j$/i.test(text)) return true
  const value = text.replaceAll(/(?!^)[_,]/g, '').replace(/^[+-]/, '')
  if (/^0(?:x[\da-f]+|o[0-7]+|b[01]+)$/i.test(value)) return true
  if (!/j$/i.test(value)) return decimal.test(value)
  const parts = value.slice(0, -1).split(/(?<!E)[+-]/i)
  return (
    parts.length <= 2 &&
    decimal.test(parts[0]) &&
    (parts.length === 1 || !parts[1] || decimal.test(parts[1]))
  )
}

export function classify(value: unknown, stack: unknown): number {
  const word = String(value)
  if (word === 'True' || word === 'False') return terms.Boolean
  if (word === 'None') return terms.None
  if (numeric(word)) return terms.Number
  const state = stack as Stack
  if (state.canShift(terms.DefName)) return terms.DefName
  if (!state.canShift(terms.Operator)) return -1
  if (definitions.has(word)) return terms.DefKeyword
  return special.has(word) ? terms.SpecialKeyword : terms.Operator
}

export const strings: ExternalTokenizer = new ExternalTokenizer((input) => {
  const next = () => input.next
  if (next() === HASH && input.peek(1) === OPEN) {
    input.advance(2)
    let delimiter = ''
    while (next() !== OPEN) {
      if (next() < 0 || next() === CLOSE) return
      delimiter += String.fromCharCode(next())
      input.advance()
    }
    input.advance()
    const end = ']' + delimiter + ']'
    let matched = 0
    while (next() >= 0) {
      const c = next()
      input.advance()
      if (c === end.charCodeAt(matched)) matched++
      else matched = c === CLOSE ? 1 : 0
      if (matched === end.length) {
        input.acceptToken(terms.BracketString)
        return
      }
    }
    return
  }
  let prefix = ''
  while (prefix.length < 2 && 'brft'.includes(String.fromCharCode(next()))) {
    prefix += String.fromCharCode(next())
    input.advance()
  }
  if (next() !== QUOTE || (prefix.length === 2 && !/^(?:r[bft]|[bft]r)$/.test(prefix))) return
  input.advance()
  const formatted = /[ft]/.test(prefix)
  let depth = 0
  let quoted = false
  while (next() >= 0) {
    const c = next()
    input.advance()
    if (c === BACKSLASH && next() >= 0) input.advance()
    else if (c === QUOTE) {
      if (!depth) {
        input.acceptToken(terms.String)
        return
      }
      quoted = !quoted
    } else if (formatted && !quoted) {
      if (c === LEFT_BRACE) {
        if (!depth && next() === LEFT_BRACE) input.advance()
        else depth++
      } else if (c === RIGHT_BRACE && depth) depth--
    }
  }
})
