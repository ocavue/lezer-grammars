import { ContextTracker, ExternalTokenizer, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { BAR, CLOSE_PAREN, HASH } from './unicode.ts'

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== HASH || input.peek(1) !== BAR) return
  input.advance(2)
  let depth = 1
  while (input.peek(0) >= 0) {
    const ch = input.peek(0)
    input.advance()
    if (ch === HASH && input.peek(0) === BAR) {
      depth++
      input.advance()
    } else if (ch === BAR && input.peek(0) === HASH) {
      input.advance()
      if (--depth === 0) {
        input.acceptToken(terms.BlockComment)
        return
      }
    }
  }
  input.acceptToken(terms.UnclosedComment)
})

export function classifyBits(value: unknown, _stack: unknown): number {
  const match = /^#(\d*)\*([01]*)$/.exec(String(value))
  if (!match) return terms.InvalidBits
  const size = match[1]
  const bits = match[2].length
  if (size && (bits === 0 ? Number(size) !== 0 : bits > Number(size))) return terms.InvalidBits
  return -1
}

const definitions = new Set(
  'defun defmacro defvar defparameter defconstant defclass defstruct defmethod defgeneric defpackage deftype defsetf define-condition define-compiler-macro define-modify-macro define-setf-expander define-symbol-macro'.split(
    ' ',
  ),
)
const special = new Set(
  'block catch eval-when flet function go if labels let let* load-time-value locally macrolet multiple-value-call multiple-value-prog1 progn progv quote return-from setq symbol-macrolet tagbody the throw unwind-protect lambda when unless and or cond case typecase loop do do* dolist dotimes setf return in-package declare handler-case multiple-value-bind destructuring-bind'.split(
    ' ',
  ),
)

export function classify(value: unknown, context: unknown): number {
  const word = String(value)
  const stack = context as Stack
  if (word === '.') return stack.canShift(terms.Dot) ? terms.Dot : terms.InvalidDots
  if (/^\.{2,}$/.test(word)) return terms.InvalidDots
  if (word.startsWith(':')) return terms.Keyword
  if (/^[+-]?(?:\d+\.?|\d+\/\d+|(?:\d*\.\d+|\d+\.?)[esfdl][+-]?\d+|\d*\.\d+)$/i.test(word))
    return terms.Number
  const name = word.toLowerCase().replace(/^(?:cl|common-lisp):{1,2}/, '')
  if (name === 'nil') return terms.Nil
  if (name === 't') return terms.Boolean
  if (/^&(?:optional|rest|body|key|allow-other-keys|aux|whole|environment)$/.test(name))
    return terms.LambdaKeyword
  if (stack.canShift(terms.DefName)) return terms.DefName
  if (stack.canShift(terms.Operator)) {
    if (definitions.has(name)) return terms.DefKeyword
    if (special.has(name)) return terms.SpecialKeyword
    return terms.Operator
  }
  return -1
}

export const depth: ContextTracker<number> = new ContextTracker<number>({
  start: 0,
  shift(level, term) {
    return term === terms.open || term === terms.VectorStart ? level + 1 : level
  },
  reduce(level, term) {
    return term === terms.List || term === terms.Vector ? level - 1 : level
  },
  hash: (level) => level * 0x10000,
})

export const tails: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === CLOSE_PAREN && stack.canShift(terms.missingTail))
      input.acceptToken(terms.missingTail)
  },
  { contextual: true },
)
