import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  DOT,
  PAREN,
  BRACKET,
  AT,
  CLOSE,
  STAR,
  CR,
  LF,
  LT,
  OPEN,
  SLASH,
  SPACE,
  TAB,
} from './unicode.ts'

function blank(c: number): boolean {
  return c === SPACE || c === TAB || c === LF || c === CR
}

function word(input: InputStream, offset = 0): string {
  let value = ''
  while (value.length < 16) {
    const char = String.fromCharCode(input.peek(offset + value.length))
    if (!/[\w.:-]/.test(char)) break
    value += char
  }
  return value
}

const templates = new Map([
  ['templ', terms.Templ],
  ['css', terms.Css],
  ['script', terms.Script],
])
export const declarations: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.pos && input.peek(-1) !== LF && input.peek(-1) !== CR) return
  const name = word(input)
  const term = templates.get(name)
  if (term && blank(input.peek(name.length))) input.acceptToken(term, name.length)
})

const voids = new Set(
  'area base br col embed hr img input link meta param source track wbr'.split(' '),
)
export const names: ExternalTokenizer = new ExternalTokenizer((input) => {
  const name = word(input).toLowerCase()
  if (voids.has(name)) input.acceptToken(terms.VoidName, name.length)
  else if (name === 'script') input.acceptToken(terms.ScriptName, name.length)
  else if (name === 'style') input.acceptToken(terms.StyleName, name.length)
})

export const raw: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const script = stack.canShift(terms.ScriptText)
    const tag = script ? 'script' : 'style'
    let end = 0
    while (input.peek(end) >= 0) {
      if (
        input.peek(end) === LT &&
        input.peek(end + 1) === SLASH &&
        word(input, end + 2).toLowerCase() === tag
      )
        break
      end++
    }
    if (end) input.acceptToken(script ? terms.ScriptText : terms.StyleText, end)
  },
  { contextual: true },
)

const controls = new Map([
  ['if', terms.If],
  ['for', terms.For],
  ['switch', terms.Switch],
  ['else', terms.Else],
  ['case', terms.Case],
  ['default:', terms.Default],
])
export const content: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = input.next
    if (c < 0 || blank(c) || c === LT || c === CLOSE || c === AT) return
    if ((c === DOT || c === PAREN || c === BRACKET) && stack.canShift(terms.childOpen)) return
    if (c === OPEN) {
      let before = -1
      while (input.peek(before) === SPACE || input.peek(before) === TAB) before--
      if (stack.canShift(terms.childOpen) && input.peek(before) !== LF && input.peek(before) !== CR)
        input.acceptToken(terms.childOpen, 1)
      else if (stack.canShift(terms.children)) {
        let end = 1
        while (blank(input.peek(end))) end++
        for (const ch of 'children...') if (input.peek(end++) !== ch.charCodeAt(0)) return
        while (blank(input.peek(end))) end++
        if (input.peek(end) === CLOSE) input.acceptToken(terms.children, end + 1)
      }
      return
    }
    if (c === SLASH && (input.peek(1) === SLASH || input.peek(1) === STAR)) return
    const name = word(input)
    const term = controls.get(name)
    if (
      term &&
      (term === terms.Default || blank(input.peek(name.length))) &&
      stack.canShift(term)
    ) {
      input.acceptToken(term, term === terms.Default ? name.length - 1 : name.length)
      return
    }
    if (!stack.canShift(terms.Text)) return
    let end = 0
    while (true) {
      const next = input.peek(end)
      if (
        next < 0 ||
        next === LF ||
        next === CR ||
        next === OPEN ||
        next === CLOSE ||
        next === LT ||
        (next === AT && blank(input.peek(end - 1)))
      )
        break
      end++
    }
    if (end) input.acceptToken(terms.Text, end)
  },
  { contextual: true },
)

export const composite: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (
    input.next === OPEN &&
    /[\w\]]/.test(String.fromCharCode(input.peek(-1))) &&
    /["'`0-9]/.test(String.fromCharCode(input.peek(1)))
  )
    input.acceptToken(terms.compositeOpen, 1)
})
