import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AT,
  BACKSLASH,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARRIAGE_RETURN,
  LOWER_A,
  LOWER_Z,
  NEWLINE,
  SPACE,
  STAR,
  TAB,
  UPPER_A,
  UPPER_Z,
} from './unicode.ts'

const mathEnvironments = new Set(
  [
    'align',
    'alignat',
    'displaymath',
    'eqnarray',
    'equation',
    'flalign',
    'gather',
    'math',
    'multline',
  ].flatMap((name) => [name, `${name}*`]),
)

const verbatimEnvironments = new Set([
  'BVerbatim',
  'LVerbatim',
  'Verbatim',
  'Verbatim*',
  'filecontents',
  'filecontents*',
  'lstlisting',
  'minted',
  'verbatim',
  'verbatim*',
])

const commentEnvironment = 'comment'

const structureKeywords = new Set([
  'LoadClass',
  'NeedsTeXFormat',
  'ProvidesClass',
  'ProvidesFile',
  'ProvidesPackage',
  'RequirePackage',
  'chapter',
  'documentclass',
  'documentstyle',
  'include',
  'includeonly',
  'input',
  'paragraph',
  'part',
  'section',
  'subparagraph',
  'subsection',
  'subsubsection',
  'usepackage',
])

const definitionKeywords = new Set([
  'DeclareDocumentCommand',
  'DeclareMathOperator',
  'DeclareRobustCommand',
  'NewDocumentCommand',
  'NewDocumentEnvironment',
  'ProvideDocumentCommand',
  'RenewDocumentCommand',
  'RenewDocumentEnvironment',
  'def',
  'edef',
  'gdef',
  'let',
  'newcommand',
  'newenvironment',
  'newtheorem',
  'providecommand',
  'renewcommand',
  'renewenvironment',
  'xdef',
])

const textCommands = new Set([
  'fbox',
  'hbox',
  'intertext',
  'makebox',
  'mbox',
  'shortintertext',
  'text',
  'textbf',
  'textit',
  'textmd',
  'textnormal',
  'textrm',
  'textsc',
  'textsf',
  'textsl',
  'texttt',
  'textup',
  'vbox',
])

const bareCommands = new Set(
  ['big', 'Big', 'bigg', 'Bigg']
    .flatMap((name) => [name, `${name}l`, `${name}m`, `${name}r`])
    .concat(['@ifnextchar', '@ifstar', 'kernel@ifnextchar', 'left', 'middle', 'right']),
)

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isLetter(code: number): boolean {
  return (code >= UPPER_A && code <= UPPER_Z) || (code >= LOWER_A && code <= LOWER_Z) || code === AT
}

function isLineEnd(code: number): boolean {
  return code < 0 || code === NEWLINE || code === CARRIAGE_RETURN
}

function readWord(input: InputStream, offset: number): string {
  let word = ''
  while (isLetter(peek(input, offset + word.length))) {
    word += String.fromCharCode(peek(input, offset + word.length))
  }
  return word
}

function skipSpaces(input: InputStream, offset: number): number {
  while (peek(input, offset) === SPACE || peek(input, offset) === TAB) offset++
  return offset
}

function readEnvironmentName(input: InputStream, offset: number): string | null {
  offset = skipSpaces(input, offset)
  if (peek(input, offset) !== BRACE_OPEN) return null
  let name = readWord(input, offset + 1)
  offset += 1 + name.length
  if (peek(input, offset) === STAR) {
    name += '*'
    offset++
  }
  return peek(input, offset) === BRACE_CLOSE ? name : null
}

function isVerbatimName(name: string | null): boolean {
  return name !== null && (verbatimEnvironments.has(name) || name === commentEnvironment)
}

function atVerbatimEnd(input: InputStream, offset: number): boolean {
  if (peek(input, offset) !== BACKSLASH || readWord(input, offset + 1) !== 'end') return false
  return isVerbatimName(readEnvironmentName(input, offset + 4))
}

function readBegin(input: InputStream, stack: Stack): boolean {
  if (readWord(input, 1) !== 'begin') return false
  const name = readEnvironmentName(input, 6)
  let term = terms.begin
  if (name === commentEnvironment) term = terms.beginComment
  else if (name !== null && verbatimEnvironments.has(name)) term = terms.beginVerbatim
  else if (name !== null && mathEnvironments.has(name)) term = terms.beginMath
  if (!stack.canShift(term)) term = terms.begin
  if (!stack.canShift(term)) return false
  input.acceptToken(term, 6)
  return true
}

function readVerbCommand(input: InputStream, stack: Stack): boolean {
  if (!stack.canShift(terms.verbCommand) || readWord(input, 1) !== 'verb') return false
  let length = 5
  if (peek(input, length) === STAR) length++
  const delimiter = peek(input, length)
  if (isLineEnd(delimiter) || delimiter === SPACE || delimiter === TAB) return false
  input.acceptToken(terms.verbCommand, length)
  return true
}

function readVerbatimText(input: InputStream): void {
  const delimiter = peek(input, 0)
  input.advance()
  while (true) {
    const next = peek(input, 0)
    if (isLineEnd(next)) break
    input.advance()
    if (next === delimiter) break
  }
  input.acceptToken(terms.VerbatimText)
}

function readVerbatimContent(input: InputStream): boolean {
  const first = peek(input, 0)
  if (first === BRACKET_OPEN || first === BRACE_OPEN) return false
  let length = 0
  while (peek(input, length) >= 0 && !atVerbatimEnd(input, length)) length++
  if (length === 0) return false
  input.acceptToken(terms.VerbatimContent, length)
  return true
}

export const verbatim: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.VerbatimText)) {
      readVerbatimText(input)
      return
    }
    if (stack.canShift(terms.VerbatimContent) && readVerbatimContent(input)) return
    if (peek(input, 0) !== BACKSLASH) return
    if (readBegin(input, stack)) return
    readVerbCommand(input, stack)
  },
  { contextual: true },
)

export const brackets: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = peek(input, 0)
    if (next === BRACKET_OPEN) {
      const previous = peek(input, -1)
      const open =
        stack.canShift(terms.optOpen) &&
        previous !== SPACE &&
        previous !== TAB &&
        !isLineEnd(previous)
      input.acceptToken(open ? terms.optOpen : terms.bracket, 1)
    } else if (next === BRACKET_CLOSE) {
      input.acceptToken(stack.canShift(terms.optClose) ? terms.optClose : terms.bracket, 1)
    }
  },
  { contextual: true },
)

function commandTerm(name: string): number {
  if (name === 'end') return terms.EndKeyword
  if (structureKeywords.has(name)) return terms.StructureKeyword
  if (definitionKeywords.has(name)) return terms.DefinitionKeyword
  if (bareCommands.has(name)) return terms.bareCommand
  if (textCommands.has(name)) return terms.textCommand
  return terms.controlWord
}

export const commands: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (peek(input, 0) !== BACKSLASH) return
  const name = readWord(input, 1)
  if (name.length === 0) return
  const star = peek(input, 1 + name.length) === STAR ? 1 : 0
  input.acceptToken(commandTerm(name), 1 + name.length + star)
})
