import { ExternalTokenizer, type InputStream } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { BACKSLASH, BACKTICK, CR, LF } from './unicode.ts'

function char(input: InputStream, offset: number): string {
  const code = input.peek(offset)
  return code < 0 ? '' : String.fromCharCode(code)
}

function commentEnd(input: InputStream, start: number): number {
  const kind = char(input, start + 1)
  let i = start + 2
  while (true) {
    const c = char(input, i)
    if (!c) return i
    if (kind === '/' && (c === LF || c === CR)) return i
    if (kind === '*' && c === '*' && char(input, i + 1) === '/') return i + 2
    i++
  }
}

function skipTrivia(input: InputStream, start: number): number {
  let i = start
  while (true) {
    const c = char(input, i)
    if (/\s/.test(c)) i++
    else if (c === '/' && /[/*]/.test(char(input, i + 1))) i = commentEnd(input, i)
    else return i
  }
}

function qualifiedNameDelimiter(input: InputStream): string {
  let i = char(input, 0) === '[' ? skipTrivia(input, 1) : 0
  while (true) {
    if (!/[\p{L}_$]/u.test(char(input, i))) return ''
    do {
      i++
    } while (/[\p{L}\p{N}_$]/u.test(char(input, i)))
    i = skipTrivia(input, i)
    if (char(input, i) !== '.') return char(input, i)
    i = skipTrivia(input, i + 1)
  }
}

function literalEnd(input: InputStream, start: number, quote: string): number {
  let inClass = false
  let i = start + 1
  while (true) {
    const c = char(input, i)
    if (!c || (quote !== BACKTICK && (c === CR || c === LF))) return i
    i++
    if (quote === BACKTICK && c === '$' && char(input, i) === '{') return i + 1
    if (c === BACKSLASH && char(input, i)) i++
    else if (c === quote && !inClass) return i
    else if (quote === '/' && c === '[') inClass = true
    else if (quote === '/' && c === ']') inClass = false
  }
}

function continuesStatement(input: InputStream, offset: number): boolean {
  let word = ''
  while (/[a-z]/.test(char(input, offset)) && word.length < 11) word += char(input, offset++)
  return (
    /^(?:else|catch|finally|instanceof|in|as)$/.test(word) && !/[\w$]/.test(char(input, offset))
  )
}

function scriptEnd(input: InputStream, parameter = false): number {
  const block = !parameter && char(input, 0) === '{'
  const templates: number[] = []
  let depth = 0
  let end = 0
  let condition = false
  let operand = true
  let i = 0
  while (true) {
    const c = char(input, i)
    if (!c || (!depth && c === '}')) return end
    if (parameter && !depth && (c === ',' || c === ')')) return end
    if (!depth && c === ';' && !continuesStatement(input, skipTrivia(input, i + 1))) return end
    if (c === CR || c === LF) {
      i = skipTrivia(input, i + 1)
      if (
        !parameter &&
        !depth &&
        !operand &&
        !/[([.?:+*/%&|<>=-]/.test(char(input, i)) &&
        !continuesStatement(input, i)
      )
        return end
      continue
    }
    if (/\s/.test(c)) {
      i++
      continue
    }
    if (c === '/' && /[/*]/.test(char(input, i + 1))) {
      i = commentEnd(input, i)
      continue
    }
    if (c === BACKTICK || (c === '}' && templates.at(-1) === depth)) {
      if (c === '}') {
        templates.pop()
        depth--
      }
      i = literalEnd(input, i, BACKTICK)
      operand = char(input, i - 1) === '{'
      if (operand) templates.push(++depth)
    } else if (c === '"' || c === "'" || (c === '/' && operand)) {
      i = literalEnd(input, i, c)
      operand = false
    } else if ((c === '+' || c === '-') && char(input, i + 1) === c) {
      i += 2
    } else if (/[\w$]/.test(c)) {
      let word = ''
      do {
        word += char(input, i++)
      } while (/[\w$]/.test(char(input, i)))
      if (!depth && /^(?:if|switch|while|for|catch)$/.test(word)) condition = true
      operand =
        (!depth && condition) ||
        /^(?:return|throw|typeof|new|void|instanceof|in|as|else)$/.test(word)
    } else {
      i++
      if (/[({[]/.test(c)) depth++
      if (/[)}\]]/.test(c) && depth > 0) {
        depth--
        if (block && !depth) return i
      }
      if (condition && !depth && c === ')') {
        condition = false
        operand = true
      } else operand = /[({[.:?,=+*/%&|<>!~^-]/.test(c)
    }
    end = i
  }
}

function atTriviaOrEnd(input: InputStream): boolean {
  const first = char(input, 0)
  return !first || /\s/.test(first) || (first === '/' && /[/*]/.test(char(input, 1)))
}

export const script: ExternalTokenizer = new ExternalTokenizer(
  (input) => {
    if (atTriviaOrEnd(input)) return
    const delimiter = qualifiedNameDelimiter(input)
    if (delimiter === ':') return
    if (delimiter === '{') {
      input.acceptToken(terms.objectStart)
      return
    }
    const length = scriptEnd(input)
    if (length) input.acceptToken(terms.ScriptValue, length)
  },
  { contextual: true },
)

export const initializer: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (atTriviaOrEnd(input)) return
  const length = scriptEnd(input, true)
  if (length) input.acceptToken(terms.DefaultValue, length)
})

export const method: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (char(input, 0) === '{') input.acceptToken(terms.MethodBody, scriptEnd(input))
})
