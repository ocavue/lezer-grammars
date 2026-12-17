import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  EOF,
  LF,
  CR,
  SPACE,
  TAB,
  BACKSLASH,
  SLASH,
  PERCENT,
  BACKTICK,
  LESS,
  OPEN,
  CLOSE,
  COLON,
  DOT,
  PAREN,
  BRACKET,
} from './unicode.ts'

const keywords = new Map<string, number>([
  ['fun', terms.funKeyword],
  ['def', terms.defKeyword],
  ['class', terms.classKeyword],
  ['struct', terms.classKeyword],
  ['union', terms.classKeyword],
  ['module', terms.moduleKeyword],
  ['enum', terms.enumKeyword],
  ['lib', terms.libKeyword],
  ['annotation', terms.annotationKeyword],
  ['macro', terms.macroKeyword],
  ['if', terms.ifKeyword],
  ['unless', terms.ifKeyword],
  ['while', terms.loopKeyword],
  ['until', terms.loopKeyword],
  ['case', terms.caseKeyword],
  ['select', terms.selectKeyword],
  ['begin', terms.beginKeyword],
  ['do', terms.doKeyword],
  ['end', terms.End],
  ['nil', terms.Nil],
  ['true', terms.Bool],
  ['false', terms.Bool],
  ['self', terms.Self],
])
for (const name of 'abstract alias as as? break else elsif ensure extend for forall in include instance_sizeof is_a? next nil? of offsetof out pointerof private protected require rescue responds_to? return sizeof super then type typeof uninitialized when with yield __FILE__ __DIR__ __LINE__ __END_LINE__'.split(
  ' ',
))
  keywords.set(name, terms.Keyword)

function char(input: InputStream, offset: number): string {
  return String.fromCharCode(input.peek(offset))
}

function previous(input: InputStream): number {
  let i = -1
  while (input.peek(i) === SPACE || input.peek(i) === TAB) i--
  return i
}

function before(input: InputStream, i: number, word: string): boolean {
  for (let j = word.length - 1; j >= 0; j--, i--) if (char(input, i) !== word[j]) return false
  return !/\w/.test(char(input, i))
}

function prefix(input: InputStream, i: number): boolean {
  return (
    input.peek(i) === EOF ||
    /[\n;({[=,:|&+\-*>%~]/.test(char(input, i)) ||
    before(input, i, 'then') ||
    before(input, i, 'else')
  )
}

export const names: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next === EOF || !/[a-z_\u{80}-\u{FEFE}]/iu.test(char(input, 0))) return
  let word = char(input, 0)
  while (/[\w\u{80}-\u{FEFE}]/u.test(char(input, word.length))) word += char(input, word.length)
  if (/[?!]/.test(char(input, word.length)) && char(input, word.length + 1) !== '=')
    word += char(input, word.length)
  const i = previous(input)
  let token = keywords.get(word)
  if (input.peek(-1) === DOT && input.peek(-2) !== DOT) token = terms.PropertyName
  else if (input.peek(word.length) === COLON && input.peek(word.length + 1) !== COLON)
    token = terms.PropertyName
  else if ((before(input, i, 'def') || before(input, i, 'fun')) && word !== 'self')
    token = terms.MethodName
  else if (
    token &&
    token !== terms.Self &&
    ((word === 'module' && /[(,]/.test(char(input, i))) ||
      before(input, i, 'getter') ||
      before(input, i, 'property') ||
      before(input, i, 'setter') ||
      (input.peek(word.length) === SPACE &&
        input.peek(word.length + 1) === COLON &&
        input.peek(word.length + 2) === SPACE))
  )
    token = terms.VariableName
  else if (word === 'union' && !/[A-Z{]/.test(char(input, word.length + 1)))
    token = terms.VariableName
  else if (token === terms.defKeyword && before(input, i, 'abstract')) token = terms.Keyword
  else if (token === terms.ifKeyword && !prefix(input, i)) token = terms.Keyword
  else if (!token) {
    if (/^[A-Z]/.test(word)) token = terms.TypeName
    else if (input.peek(word.length) === PAREN || before(input, i, 'macro'))
      token = terms.MethodName
    else token = terms.VariableName
  }
  input.acceptToken(token, word.length)
})

const pairs = new Map([
  ['(', ')'],
  ['[', ']'],
  ['{', '}'],
  ['<', '>'],
  ['|', '|'],
])

function delimited(input: InputStream, start: number, term: number): void {
  const open = char(input, start)
  const close = pairs.get(open) ?? open
  const raw = start === 2 && char(input, 1) === 'q'
  let depth = 1
  for (let i = start + 1; input.peek(i) !== EOF; i++) {
    if (!raw && input.peek(i) === BACKSLASH) {
      if (input.peek(i + 1) === EOF) return
      i++
    } else if (char(input, i) === close) {
      if (--depth === 0) {
        i++
        if (term === terms.Regex) while (/[imx]/.test(char(input, i))) i++
        input.acceptToken(term, i)
        return
      }
    } else if (char(input, i) === open) depth++
  }
}

function heredoc(input: InputStream): void {
  const quote = char(input, 3) === "'"
  let i = quote ? 4 : 3
  let label = ''
  while (/\w/.test(char(input, i))) label += char(input, i++)
  if (!label || (quote && char(input, i++) !== "'")) return
  while (input.peek(i) !== EOF) {
    if (input.peek(i++) !== LF) continue
    while (input.peek(i) === SPACE || input.peek(i) === TAB) i++
    let j = 0
    while (j < label.length && char(input, i + j) === label[j]) j++
    const end = input.peek(i + j)
    if (j === label.length && (end === LF || end === CR || end === EOF)) {
      input.acceptToken(terms.Heredoc, i + j)
      return
    }
  }
}

export const literals: ExternalTokenizer = new ExternalTokenizer((input) => {
  switch (input.next) {
    case BRACKET:
      if (/[\w?!\])}"']/.test(char(input, -1))) input.acceptToken(terms.IndexStart, 1)
      break
    case OPEN:
      if (input.peek(1) === OPEN) input.acceptToken(terms.MacroOpen, 2)
      else if (input.peek(1) === PERCENT) input.acceptToken(terms.MacroStart, 2)
      break
    case PERCENT: {
      if (input.peek(1) === CLOSE) {
        input.acceptToken(terms.MacroEnd, 2)
        return
      }
      const kind = char(input, 1)
      const start = /[qQwixr]/.test(kind) ? 2 : 1
      if (pairs.has(char(input, start)))
        delimited(
          input,
          start,
          kind === 'r' ? terms.Regex : kind === 'x' ? terms.Command : terms.PercentString,
        )
      break
    }
    case BACKTICK:
      if (before(input, previous(input), 'def')) input.acceptToken(terms.MethodName, 1)
      else delimited(input, 0, terms.Command)
      break
    case SLASH: {
      const i = previous(input)
      if (
        prefix(input, i) ||
        before(input, i, 'return') ||
        (i < -1 && /[?!]/.test(char(input, i)) && !/\s/.test(char(input, 1)))
      )
        delimited(input, 0, terms.Regex)
      break
    }
    case LESS:
      if (input.peek(1) === LESS && char(input, 2) === '-') heredoc(input)
  }
})
