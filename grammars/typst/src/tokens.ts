import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { TICK, BACKSLASH, LF, CR, HIGH_SURROGATE, LOW_SURROGATE } from './unicode.ts'

const statements = new Map([
  ['let', terms.letKeyword],
  ['set', terms.setKeyword],
  ['show', terms.showKeyword],
  ['import', terms.importKeyword],
  ['include', terms.includeKeyword],
  ['if', terms.controlKeyword],
  ['for', terms.controlKeyword],
  ['while', terms.controlKeyword],
  ['context', terms.contextKeyword],
  ['return', terms.returnKeyword],
])
const keywords = new Set(['else', 'break', 'continue', 'in', 'as', 'and', 'or', 'not'])
const start = /[\p{ID_Start}_]/u
const name = /[\p{ID_Continue}-]/u
const label = /[\p{ID_Continue}.:-]/u

export const scan: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    function at(i: number) {
      const n = input.peek(i)
      return n < 0 ? '' : String.fromCharCode(n)
    }
    function point(i: number) {
      const first = at(i)
      return HIGH_SURROGATE.test(first) && LOW_SURROGATE.test(at(i + 1)) ? first + at(i + 1) : first
    }
    function labelLength(offset: number) {
      if (at(offset) !== '<') return 0
      let i = offset + 1
      while (label.test(point(i))) i += point(i).length
      return i > offset + 1 && at(i) === '>' ? i - offset + 1 : 0
    }
    function blockCommentEnd(offset: number) {
      let depth = 1,
        i = offset + 2
      while (at(i) && depth) {
        if (at(i) === '/' && at(i + 1) === '*') {
          depth++
          i += 2
        } else if (at(i) === '*' && at(i + 1) === '/') {
          depth--
          i += 2
        } else i++
      }
      return i
    }
    function emit(token: number, length = 1) {
      input.advance(length)
      input.acceptToken(token)
    }
    const c = at(0),
      next = at(1)
    const suffix = c === '(' || c === '[' || (c === '.' && start.test(point(1)))
    if (suffix && stack.canShift(terms.join)) return emit(terms.join, 0)
    const lineEnd = !c || c === LF || c === CR || c === ']'
    if (lineEnd && stack.canShift(terms.endStatement)) return emit(terms.endStatement, 0)
    if (lineEnd && stack.canShift(terms.lineEnd)) return emit(terms.lineEnd, 0)
    if (stack.canShift(terms.headingEnd)) {
      let i = 0
      while (at(i) === ' ' || at(i) === '\t') i++
      if (lineEnd || labelLength(i)) return emit(terms.headingEnd, 0)
    }
    if (c === '$' && stack.canShift(terms.mathEnd)) return emit(terms.mathEnd, 0)
    if (stack.canShift(terms.beforeElse)) {
      let i = 0
      while (at(i) === ' ' || at(i) === '\t') i++
      while (at(i) === '/' && at(i + 1) === '*') {
        i = blockCommentEnd(i)
        while (at(i) === ' ' || at(i) === '\t') i++
      }
      if (
        at(i) === 'e' &&
        at(i + 1) === 'l' &&
        at(i + 2) === 's' &&
        at(i + 3) === 'e' &&
        !name.test(point(i + 4))
      ) {
        return emit(terms.beforeElse, 0)
      }
    }
    if (stack.canShift(terms.endInline)) {
      if (suffix) return
      return c === ';' ? emit(terms.inlineSemi) : emit(terms.endInline, 0)
    }
    if (!c) return
    if (
      c === 'i' &&
      next === 'f' &&
      stack.canShift(terms.controlKeyword) &&
      !stack.canShift(terms.Identifier)
    )
      return emit(terms.controlKeyword, 2)
    if (c === '/' && next === '/') {
      let i = 2
      while (at(i) && at(i) !== LF && at(i) !== CR) i++
      return emit(terms.Comment, i)
    }
    if (c === '/' && next === '*') return emit(terms.Comment, blockCommentEnd(0))
    if (c === TICK && stack.canShift(terms.Raw)) {
      let width = 1
      while (at(width) === TICK) width++
      if (width === 2) return emit(terms.Raw, 2)
      let i = width,
        run = 0
      while (at(i) && run < width) {
        run = at(i++) === TICK ? run + 1 : 0
      }
      return emit(run === width ? terms.Raw : terms.rawStart, i)
    }
    if (c === BACKSLASH && stack.canShift(terms.Escape)) {
      let i = next && !/\s/.test(next) ? 1 + point(1).length : 1
      if (next === 'u' && at(i) === '{') {
        i++
        while (/[a-f\d]/i.test(at(i))) i++
        if (at(i) === '}') i++
      }
      return emit(terms.Escape, i)
    }
    if (c === '<' && stack.canShift(terms.Label)) {
      const size = labelLength(0)
      if (size) return emit(terms.Label, size)
    }
    if (stack.canShift(terms.MathIdentifier)) {
      if (c === ')')
        return emit(stack.canShift(terms.mathClose) ? terms.mathClose : terms.MathOperator)
      if (c === '_' || c === '^') return emit(terms.Attachment)
      if (c === '/') return emit(terms.Fraction)
      if (c === '&') return emit(terms.AlignPoint)
      if (/\p{L}/u.test(point(0))) {
        let i = point(0).length
        while (/[\p{L}\p{M}]/u.test(point(i))) i += point(i).length
        return emit(terms.MathIdentifier, i)
      }
      if (!/[\s\d"$#()]/.test(c)) return emit(terms.MathOperator, point(0).length)
      return
    }
    if (stack.canShift(terms.Identifier)) {
      let word = point(0)
      if (!start.test(word)) return
      while (name.test(point(word.length))) word += point(word.length)
      const statement = statements.get(word)
      let token: number = terms.Identifier
      if (at(-1) === '.') return emit(terms.Identifier, word.length)
      if (statement && stack.canShift(statement)) token = statement
      else if ((statement || keywords.has(word)) && stack.canShift(terms.Keyword))
        token = terms.Keyword
      else if (word === 'true' || word === 'false') token = terms.Boolean
      else if (word === 'none' || word === 'auto') token = terms.Special
      return emit(token, word.length)
    }
    if (!stack.canShift(terms.Text)) return
    if (c === '$' || c === '#') return
    if (c === '[') return emit(terms.OpenBracket)
    if (c === ']') return emit(terms.CloseBracket)
    if ((c === '*' || c === '_') && !(/[a-z0-9]/i.test(at(-1)) && /[a-z0-9]/i.test(next)))
      return emit(c === '*' ? terms.Star : terms.Underline)
    if (c === '@' && label.test(point(1))) {
      let i = 1
      while (label.test(point(i))) i += point(i).length
      while (i > 2 && /[.:]/.test(at(i - 1))) i--
      return emit(terms.Reference, i)
    }
    function linkAt(i: number) {
      if (at(i) !== 'h' || at(i + 1) !== 't' || at(i + 2) !== 't' || at(i + 3) !== 'p') return false
      const colon = at(i + 4) === 's' ? i + 5 : i + 4
      return at(colon) === ':' && at(colon + 1) === '/' && at(colon + 2) === '/'
    }
    if (linkAt(0)) {
      let i = 1
      let parentheses = 0
      let brackets = 0
      while (/[\w~:/?#@!$&'()*+,;=.%[\]\-]/.test(at(i))) {
        if (at(i) === '(') parentheses++
        if (at(i) === ')' && --parentheses < 0) break
        if (at(i) === '[') brackets++
        if (at(i) === ']' && --brackets < 0) break
        i++
      }
      while (/[.,;:!?']/.test(at(i - 1))) i--
      return emit(terms.Link, i)
    }
    let indent = 0
    if (c === ' ' || c === '\t') while (at(indent) === ' ' || at(indent) === '\t') indent++
    const prev = at(-1)
    let before = -1
    if (/[=+\d/-]/.test(c)) while (at(before) === ' ' || at(before) === '\t') before--
    if (!prev || at(before) === LF || at(before) === CR || prev === '[') {
      if (indent) return emit(terms.Text, indent)
      let i = 1
      if (c === '=') while (at(i) === '=') i++
      if (/\d/.test(c)) {
        while (/\d/.test(at(i))) i++
        if (at(i) === '.') i++
        else i = 0
      }
      if (i && (!at(i) || /\s/.test(at(i)))) {
        if (c === '=') return emit(terms.HeadingMark, i)
        if (c === '-') return emit(terms.ListMark)
        if (c === '+' || i > 1) return emit(terms.EnumMark, i)
        if (c === '/') return emit(terms.TermMark)
      }
    }
    let i = 1
    if (c !== LF && c !== CR)
      while (at(i) && at(i) !== TICK && !/[\r\n#$*_@<>[\]\\/]/.test(at(i)) && !linkAt(i)) i++
    if (at(i) === '<' && stack.canShift(terms.headingEnd) && labelLength(i)) {
      while (i > 1 && (at(i - 1) === ' ' || at(i - 1) === '\t')) i--
    }
    return emit(terms.Text, i)
  },
  { contextual: true },
)
