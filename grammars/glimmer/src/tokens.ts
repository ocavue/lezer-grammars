import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  OPEN,
  CLOSE,
  LESS,
  SLASH,
  STAR,
  BACKSLASH,
  SINGLE,
  DOUBLE,
  BACKTICK,
  LF,
  CR,
  SPACE,
  TAB,
  REGEX_PREFIX,
  DOT,
  BANG,
  PLUS,
  MINUS,
  BRACKET,
  BRACKET_CLOSE,
} from './unicode.ts'

const wordChar = /[$\p{ID_Continue}]/u
const expressionKeywords = new Set([
  'return',
  'throw',
  'case',
  'delete',
  'typeof',
  'void',
  'yield',
  'await',
  'default',
  'instanceof',
  'in',
])

const longestKeyword = Math.max(...Array.from(expressionKeywords, (keyword) => keyword.length))

function space(c: number) {
  return c === SPACE || c === TAB || c === LF || c === CR
}

function matches(input: InputStream, tag: string) {
  for (let i = 1; i < tag.length; i++) if (input.peek(i) !== tag.charCodeAt(i)) return false
  return true
}

function quoted(input: InputStream, quote: number) {
  input.advance()
  let inSet = false
  while (input.next >= 0) {
    const c = input.next
    if (quote !== BACKTICK && (c === LF || c === CR)) return
    input.advance()
    if (c === BACKSLASH) {
      if (input.peek(0) >= 0) input.advance()
    } else if (c === quote && !inSet) return
    else if (quote === SLASH) {
      if (c === BRACKET) inSet = true
      if (c === BRACKET_CLOSE) inSet = false
    }
  }
}

export const script: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  let canStartRegex = start === 0
  let afterDot = false
  while (input.next >= 0) {
    const c = input.next
    if (c === LESS && matches(input, OPEN)) {
      if (input.pos === start) return input.acceptToken(terms.StartTag, 1)
      break
    }
    if (c === SLASH && input.peek(1) === SLASH) {
      while (input.peek(0) >= 0 && input.peek(0) !== LF && input.peek(0) !== CR) input.advance()
      continue
    }
    if (c === SLASH && input.peek(1) === STAR) {
      input.advance(2)
      while (input.peek(0) >= 0 && !(input.peek(0) === STAR && input.peek(1) === SLASH))
        input.advance()
      if (input.peek(0) >= 0) input.advance(2)
      continue
    }
    if (space(c)) {
      input.advance()
      continue
    }
    if (c === SINGLE || c === DOUBLE || c === BACKTICK || (c === SLASH && canStartRegex)) {
      quoted(input, c)
      canStartRegex = false
    } else if (wordChar.test(String.fromCharCode(c))) {
      let name = ''
      while (input.next >= 0 && wordChar.test(String.fromCharCode(input.next))) {
        if (name.length <= longestKeyword) name += String.fromCharCode(input.next)
        input.advance()
      }
      canStartRegex = !afterDot && expressionKeywords.has(name)
    } else if (c === BANG) {
      input.advance()
    } else if ((c === PLUS || c === MINUS) && input.peek(1) === c) {
      input.advance(2)
    } else {
      input.advance()
      canStartRegex = REGEX_PREFIX.includes(String.fromCharCode(c))
    }
    afterDot = c === DOT
  }
  if (input.pos > start) input.acceptToken(terms.Script)
})

export const body: ExternalTokenizer = new ExternalTokenizer((input) => {
  const start = input.pos
  while (input.next >= 0 && !(input.next === LESS && matches(input, CLOSE))) input.advance()
  if (input.pos > start) input.acceptToken(terms.Body)
})
