import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { BACKSLASH, BOM, CR, LF, HASH, SEMICOLON, SLASH, STAR } from './unicode.ts'

const blocks = new Map([
  ['section', terms.SectionStart],
  ['sectionend', terms.SectionEnd],
  ['sectiongroup', terms.GroupStart],
  ['sectiongroupend', terms.GroupEnd],
  ['function', terms.FunctionStart],
  ['functionend', terms.FunctionEnd],
  ['!macro', terms.MacroStart],
  ['!macroend', terms.MacroEnd],
])

function head(text: string): number {
  if (text.endsWith(':')) return terms.Label
  return (
    blocks.get(text.toLowerCase()) ??
    (text.startsWith('!')
      ? terms.DirectiveName
      : text.startsWith('${')
        ? terms.MacroName
        : terms.CommandName)
  )
}

function argument(text: string): number {
  if (/^[+-]?(?:0x[\da-f]+|\d+)$/i.test(text)) return terms.Number
  if (/^[+*/%&|^~!<>=-]+$/.test(text)) return terms.Operator
  if (/^\/[a-z]/i.test(text)) return terms.Option
  return terms.Word
}

function newline(code: number): boolean {
  return code === CR || code === LF
}

export const words: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const start = input.next
    if (start === HASH || start === SEMICOLON) {
      while (input.next >= 0) {
        if (newline(input.next)) {
          if (input.peek(-1) !== BACKSLASH) break
          if (input.next === CR && input.peek(1) === LF) input.advance()
        }
        input.advance()
      }
      input.acceptToken(terms.Comment)
      return
    }
    if (input.next === SLASH && input.peek(1) === STAR) return
    const first = !stack.canShift(terms.Word)
    let text = ''
    while (input.next >= 0) {
      const ch = String.fromCharCode(input.next)
      if (input.next === BOM || /[ \t\r\n]/.test(ch) || (!text && /["'`]/.test(ch))) break
      if (input.next === BACKSLASH && newline(input.peek(1))) break
      if (!first && !text && ch === '$' && /[\w{($\\]/.test(String.fromCharCode(input.peek(1))))
        return
      text += ch
      input.advance()
    }
    if (text) input.acceptToken(first ? head(text) : argument(text))
  },
  { contextual: true },
)
