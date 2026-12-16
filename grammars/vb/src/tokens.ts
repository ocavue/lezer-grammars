import type { InputStream, Stack } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  APOSTROPHE,
  BYTE_ORDER_MARK,
  CARRIAGE_RETURN,
  COLON,
  DOLLAR,
  DOT,
  DOUBLE_QUOTE,
  EQUALS,
  EXCLAMATION,
  GREATER_THAN,
  HASH,
  IDEOGRAPHIC_SPACE,
  LATIN_START,
  LEFT_BRACE,
  LEFT_BRACKET,
  LEFT_PAREN,
  LEFT_SINGLE_QUOTE,
  LESS_THAN,
  LOWER_A,
  LOWER_Z,
  MINUS,
  NEWLINE,
  NINE,
  PERCENT,
  PLUS,
  QUESTION,
  RIGHT_BRACE,
  RIGHT_BRACKET,
  RIGHT_PAREN,
  RIGHT_SINGLE_QUOTE,
  SLASH,
  SPACE,
  TAB,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

function split(words: string): string[] {
  return words.trim().split(/\s+/)
}

function keywords(words: string): Map<string, number> {
  const table = terms as unknown as Record<string, number>
  return new Map(split(words).map((word) => [word, table[`${word}Kw`]]))
}

const reservedWords = keywords(`
addhandler addressof alias and andalso as boolean byref byte byval call case catch cbool cbyte
cchar cdate cdbl cdec char cint class clng cobj const continue csbyte cshort csng cstr ctype
cuint culng cushort date decimal declare default delegate dim directcast do double each else
elseif end enum erase error event exit false finally for friend function get gettype
getxmlnamespace global gosub goto handles if implements imports in inherits integer interface is
isnot let lib like long loop me mod module mustinherit mustoverride mybase myclass nameof
namespace narrowing new next not nothing notinheritable notoverridable object of on operator
option optional or orelse overloads overridable overrides paramarray partial private property
protected public raiseevent readonly redim removehandler resume return sbyte select set shadows
shared short single static step stop string structure sub synclock then throw to true try
trycast typeof uinteger ulong ushort using wend when while widening with withevents writeonly
xor
`)

const contextualWords = keywords(`
aggregate ansi ascending assembly async auto await binary by compare custom descending distinct
equals explicit from group infer into iterator join key off order out preserve skip strict take
text unicode until where yield istrue isfalse
`)

const blockEnds = new Set(
  split(`
if sub function class module namespace structure interface enum property get set event
addhandler removehandler raiseevent operator select try while with using synclock
`),
)

const methodPrefixes = new Set(
  split(`
function sub property async iterator public private protected friend shared shadows overloads
overrides overridable notoverridable mustoverride static partial default readonly
`),
)

const queryWords = new Set(
  split(`
aggregate distinct from group join let order select skip take where into on equals in
`),
)

const continuationWords = new Set(
  split(`
and andalso or orelse xor mod not is isnot like in from where select let by on equals into
aggregate distinct skip take ascending descending addressof typeof await return
`),
)

const expressionWords = new Set(
  split(`
addressof boolean byte cbool cbyte cchar cdate cdbl cdec char cint clng cobj csbyte cshort csng
cstr ctype cuint culng cushort date decimal directcast double false function gettype
getxmlnamespace global if integer long me mybase myclass nameof new not nothing object sbyte
short single string sub true trycast typeof uinteger ulong ushort
`),
)

function isOneOf(char: number, chars: string): boolean {
  return char !== -1 && chars.includes(String.fromCodePoint(char))
}

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || char === IDEOGRAPHIC_SPACE || char === BYTE_ORDER_MARK
}

function isNewline(char: number): boolean {
  return char === NEWLINE || char === CARRIAGE_RETURN
}

function isLetter(char: number): boolean {
  return (
    (char >= UPPER_A && char <= UPPER_Z) ||
    (char >= LOWER_A && char <= LOWER_Z) ||
    (char >= LATIN_START &&
      char !== BYTE_ORDER_MARK &&
      char !== IDEOGRAPHIC_SPACE &&
      char !== LEFT_SINGLE_QUOTE &&
      char !== RIGHT_SINGLE_QUOTE)
  )
}

function isDigit(char: number): boolean {
  return char >= ZERO && char <= NINE
}

function isIdentifierChar(char: number): boolean {
  return isLetter(char) || isDigit(char) || char === UNDERSCORE
}

function isIdentifierStart(input: InputStream, offset: number): boolean {
  const char = peek(input, offset)
  return isLetter(char) || (char === UNDERSCORE && isIdentifierChar(peek(input, offset + 1)))
}

function readWord(input: InputStream, offset: number): string {
  let word = ''
  while (isIdentifierChar(peek(input, offset))) {
    word += String.fromCodePoint(peek(input, offset))
    offset++
  }
  return word
}

function lineEnd(input: InputStream, offset: number): number {
  while (peek(input, offset) !== -1 && !isNewline(peek(input, offset))) offset++
  return offset
}

function skipSpace(input: InputStream, offset: number): number {
  while (isSpace(peek(input, offset))) offset++
  return offset
}

function skipSpaceAndNewlines(input: InputStream, offset: number): number {
  while (true) {
    const char = peek(input, offset)
    if (isSpace(char) || isNewline(char)) {
      offset++
    } else if (char === UNDERSCORE && !isIdentifierChar(peek(input, offset + 1))) {
      offset++
    } else {
      return offset
    }
  }
}

function atLineStart(input: InputStream): boolean {
  let offset = -1
  while (isSpace(peek(input, offset))) offset--
  const before = peek(input, offset)
  return before === -1 || isNewline(before)
}

function isCommentStart(input: InputStream, offset: number): boolean {
  const char = peek(input, offset)
  if (char === APOSTROPHE || char === LEFT_SINGLE_QUOTE || char === RIGHT_SINGLE_QUOTE) return true
  if (char !== 82 && char !== 114) return false
  const before = peek(input, offset - 1)
  if (isIdentifierChar(before) || before === DOT) return false
  return readWord(input, offset).toLowerCase() === 'rem'
}

function isDirective(input: InputStream, offset: number, names: string[]): boolean {
  if (peek(input, offset) !== HASH) return false
  return names.includes(readWord(input, skipSpace(input, offset + 1)).toLowerCase())
}

function isEndIf(input: InputStream, offset: number): boolean {
  if (peek(input, offset) !== HASH) return false
  const after = skipSpace(input, offset + 1)
  if (readWord(input, after).toLowerCase() !== 'end') return false
  return readWord(input, skipSpace(input, after + 3)).toLowerCase() === 'if'
}

function disabledTextEnd(input: InputStream): number {
  let offset = 0
  let depth = 0
  while (true) {
    const start = skipSpace(input, offset)
    if (peek(input, start) === -1) return start
    if (isEndIf(input, start)) {
      if (depth === 0) return offset
      depth--
    } else if (isDirective(input, start, ['if'])) {
      depth++
    }
    offset = lineEnd(input, start)
    if (peek(input, offset) === CARRIAGE_RETURN) offset++
    if (peek(input, offset) === NEWLINE) offset++
    if (peek(input, offset) === -1) return offset
  }
}

export const triviaTokenizer: ExternalTokenizer = new ExternalTokenizer((input) => {
  const next = input.next
  if (next === HASH && atLineStart(input) && isLetter(peek(input, skipSpace(input, 1)))) {
    input.acceptToken(terms.PreprocessorDirective, lineEnd(input, 0))
    return
  }
  if (next !== -1 && !isNewline(next) && atLineStart(input) && !isEndIf(input, 0)) {
    let offset = -1
    while (isSpace(peek(input, offset))) offset--
    if (peek(input, offset) === NEWLINE && peek(input, offset - 1) === CARRIAGE_RETURN) offset--
    let start = offset - 1
    while (peek(input, start - 1) !== -1 && !isNewline(peek(input, start - 1))) start--
    const directive = skipSpace(input, start)
    let disabled = isDirective(input, directive, ['else', 'elseif'])
    if (!disabled && isDirective(input, directive, ['if'])) {
      const condition = readWord(input, skipSpace(input, skipSpace(input, directive + 1) + 2))
      disabled = condition.toLowerCase() === 'false' || condition === '0'
    }
    const end = disabled && isNewline(peek(input, offset)) ? disabledTextEnd(input) : 0
    if (end > 0) {
      input.acceptToken(terms.DisabledText, end)
      return
    }
  }
  if (!isCommentStart(input, 0)) return
  const doc = next === APOSTROPHE && peek(input, 1) === APOSTROPHE && peek(input, 2) === APOSTROPHE
  input.acceptToken(doc ? terms.DocComment : terms.Comment, lineEnd(input, 0))
})

interface LineInfo {
  continued: boolean
  last: number
  word: string
}

function lineCodeEnd(input: InputStream, lineEnd: number): { start: number; end: number } {
  let start = lineEnd
  while (peek(input, start - 1) !== -1 && !isNewline(peek(input, start - 1))) start--
  let inString = false
  let end = lineEnd
  for (let offset = start; offset < lineEnd; offset++) {
    const char = peek(input, offset)
    if (char === DOUBLE_QUOTE) {
      inString = !inString
    } else if (!inString && isCommentStart(input, offset)) {
      end = offset
      break
    }
  }
  while (end > start && isSpace(peek(input, end - 1))) end--
  return { start, end }
}

function analyzeLine(input: InputStream): LineInfo {
  const { start, end } = lineCodeEnd(input, 0)
  const last = end > start ? peek(input, end - 1) : -1
  if (last === UNDERSCORE && (end - 1 === start || isSpace(peek(input, end - 2)))) {
    return { continued: true, last, word: '' }
  }
  let wordStart = end
  while (wordStart > start && isIdentifierChar(peek(input, wordStart - 1))) wordStart--
  const word = wordStart < end ? readWord(input, wordStart).toLowerCase() : ''
  return { continued: false, last, word }
}

function allowsContinuation(info: LineInfo): boolean {
  if (info.word) return continuationWords.has(info.word) || reservedWords.has(info.word)
  return info.last !== -1 && !isOneOf(info.last, ')}"#]%$!@')
}

export const newlineTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next === -1) {
      if (stack.canShift(terms.eof)) input.acceptToken(terms.eof)
      return
    }
    if (!isNewline(next)) return
    const size = next === CARRIAGE_RETURN && peek(input, 1) === NEWLINE ? 2 : 1
    const info = analyzeLine(input)
    if (info.continued) {
      input.acceptToken(terms.continuationNewline, size)
      return
    }
    const start = skipSpace(input, size)
    const first = peek(input, start)
    if (isLetter(first)) {
      const word = readWord(input, start).toLowerCase()
      const term = queryWords.has(word)
        ? (reservedWords.get(word) ?? contextualWords.get(word))
        : undefined
      if (term !== undefined && stack.canShift(term)) {
        input.acceptToken(terms.continuationNewline, size)
        return
      }
    }
    if (stack.canShift(terms.newline)) {
      input.acceptToken(terms.newline, size)
      return
    }
    if (allowsContinuation(info) || first === RIGHT_PAREN || first === RIGHT_BRACE) {
      input.acceptToken(terms.continuationNewline, size)
    } else {
      input.acceptToken(terms.newline, size)
    }
  },
  { contextual: true },
)

export const bareArgsTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!isSpace(peek(input, -1)) || !stack.canShift(terms.bareArgs)) return
    const next = input.next
    const after = peek(input, 1)
    let starts: boolean
    if (isLetter(next) || next === UNDERSCORE) {
      const word = readWord(input, 0).toLowerCase()
      starts = !reservedWords.has(word) || expressionWords.has(word)
    } else if (next === MINUS || next === PLUS) {
      starts = !isSpace(after) && after !== EQUALS
    } else if (next === DOLLAR) {
      starts = after === DOUBLE_QUOTE
    } else if (next === AMPERSAND) {
      starts = isLetter(after) && isIdentifierChar(peek(input, 2))
    } else {
      starts = isDigit(next) || next === DOUBLE_QUOTE || next === LEFT_BRACKET
    }
    if (starts) input.acceptToken(terms.bareArgs)
  },
  { contextual: true },
)

const MAX_XML_LENGTH = 200_000

class XmlScanner {
  input: InputStream
  pos: number

  constructor(input: InputStream) {
    this.input = input
    this.pos = 0
  }

  char(offset = 0): number {
    return peek(this.input, this.pos + offset)
  }

  startsWith(text: string): boolean {
    for (let i = 0; i < text.length; i++) {
      if (this.char(i) !== text.codePointAt(i)) return false
    }
    return true
  }

  skipTo(text: string): boolean {
    while (this.pos < MAX_XML_LENGTH) {
      if (this.char() === -1) return false
      if (this.startsWith(text)) {
        this.pos += text.length
        return true
      }
      this.pos++
    }
    return false
  }

  skipSpace(): void {
    while (isSpace(this.char()) || isNewline(this.char())) this.pos++
  }

  name(): string {
    let name = ''
    while (
      isIdentifierChar(this.char()) ||
      this.char() === COLON ||
      this.char() === MINUS ||
      this.char() === DOT
    ) {
      name += String.fromCodePoint(this.char())
      this.pos++
    }
    return name
  }

  misc(): boolean {
    if (this.startsWith('<!--')) return this.skipTo('-->')
    if (this.startsWith('<![CDATA[')) return this.skipTo(']]>')
    if (this.startsWith('<?')) return this.skipTo('?>')
    if (this.startsWith('<%=')) return this.embedded()
    return false
  }

  embedded(): boolean {
    this.pos += 3
    let depth = 1
    while (this.pos < MAX_XML_LENGTH) {
      const char = this.char()
      if (char === -1) return false
      if (this.startsWith('<%=')) {
        depth++
        this.pos += 3
      } else if (this.startsWith('%>')) {
        this.pos += 2
        if (--depth === 0) return true
      } else if (char === DOUBLE_QUOTE) {
        this.pos++
        while (this.char() !== DOUBLE_QUOTE && this.char() !== -1 && !isNewline(this.char()))
          this.pos++
        this.pos++
      } else {
        this.pos++
      }
    }
    return false
  }

  document(): boolean {
    if (this.startsWith('<?xml')) {
      if (!this.skipTo('?>')) return false
      while (true) {
        this.skipSpace()
        if (this.startsWith('<!--') || this.startsWith('<?')) {
          if (!this.misc()) return false
        } else {
          break
        }
      }
      return this.char() === LESS_THAN && this.element()
    }
    if (this.startsWith('<!--') || this.startsWith('<![CDATA[') || this.startsWith('<?')) {
      return this.misc()
    }
    return this.element()
  }

  element(): boolean {
    this.pos++
    let name = ''
    if (this.startsWith('<%=')) {
      if (!this.embedded()) return false
    } else {
      name = this.name()
      if (!name) return false
    }
    while (true) {
      this.skipSpace()
      const char = this.char()
      if (char === SLASH && this.char(1) === GREATER_THAN) {
        this.pos += 2
        return true
      }
      if (char === GREATER_THAN) {
        this.pos++
        break
      }
      if (this.startsWith('<%=')) {
        if (!this.misc()) return false
        continue
      }
      if (!this.name() && !(this.char() === EQUALS && name.startsWith('xmlns'))) return false
      this.skipSpace()
      if (this.char() !== EQUALS) continue
      this.pos++
      this.skipSpace()
      const quote = this.char()
      if (quote === DOUBLE_QUOTE || quote === APOSTROPHE) {
        this.pos++
        while (this.char() !== quote) {
          if (this.char() === -1 || this.pos > MAX_XML_LENGTH) return false
          this.pos++
        }
        this.pos++
      } else if (!this.misc()) {
        return false
      }
    }
    if (name === 'xmlns' || name.startsWith('xmlns:')) return true
    while (true) {
      if (this.pos > MAX_XML_LENGTH || this.char() === -1) return false
      if (this.char() !== LESS_THAN) {
        this.pos++
        continue
      }
      if (this.char(1) === SLASH) {
        this.pos += 2
        return this.skipTo('>')
      }
      if (this.misc()) continue
      if (!this.element()) return false
    }
  }
}

function xmlLength(input: InputStream): number {
  const after = peek(input, 1)
  if (
    !isLetter(after) &&
    after !== UNDERSCORE &&
    after !== QUESTION &&
    after !== EXCLAMATION &&
    after !== LESS_THAN
  ) {
    if (!(after === PERCENT && peek(input, 2) === EQUALS)) return -1
  }
  const scanner = new XmlScanner(input)
  return scanner.document() ? scanner.pos : -1
}

export const punctuationTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (input.next === LEFT_PAREN) {
      const word = readWord(input, skipSpaceAndNewlines(input, 1)).toLowerCase()
      if (word === 'of') input.acceptToken(terms.typeArgsOpen, 1)
      return
    }
    if (input.next !== LESS_THAN) return
    const after = peek(input, 1)
    if (
      stack.canShift(terms.attrOpen) &&
      (isLetter(after) || after === LEFT_BRACKET || isSpace(after) || isNewline(after))
    ) {
      input.acceptToken(terms.attrOpen, 1)
      return
    }
    if (!stack.canShift(terms.XmlLiteral)) return
    const length = xmlLength(input)
    if (length > 0) input.acceptToken(terms.XmlLiteral, length)
  },
  { contextual: true },
)

export const stringTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (!stack.canShift(terms.stringClose)) return
    const next = input.next
    if (next === DOUBLE_QUOTE && peek(input, 1) !== DOUBLE_QUOTE) {
      const after = peek(input, 1)
      if (
        (after === 99 || after === 67) &&
        !isIdentifierChar(peek(input, 2)) &&
        stack.canShift(terms.charClose)
      ) {
        input.acceptToken(terms.charClose, 2)
      } else {
        input.acceptToken(terms.stringClose, 1)
      }
      return
    }
    let offset = 0
    while (true) {
      const char = peek(input, offset)
      if (char === -1) break
      if (char === DOUBLE_QUOTE) {
        if (peek(input, offset + 1) !== DOUBLE_QUOTE) break
        offset += 2
      } else if (isNewline(char)) {
        offset += char === CARRIAGE_RETURN && peek(input, offset + 1) === NEWLINE ? 2 : 1
        break
      } else {
        offset++
      }
    }
    if (offset > 0) input.acceptToken(terms.stringContent, offset)
  },
  { contextual: true },
)

export const interpolationTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next === COLON && stack.canShift(terms.FormatSpecifier)) {
      let offset = 1
      while (true) {
        const char = peek(input, offset)
        if (char === -1 || char === RIGHT_BRACE || char === DOUBLE_QUOTE || isNewline(char)) break
        offset++
      }
      input.acceptToken(terms.FormatSpecifier, offset)
      return
    }
    if (next === RIGHT_BRACE && stack.canShift(terms.interpolationEnd)) {
      input.acceptToken(terms.interpolationEnd, 1)
      return
    }
    if (!stack.canShift(terms.interpolatedEnd)) return
    if (next === LEFT_BRACE && peek(input, 1) !== LEFT_BRACE) {
      input.acceptToken(terms.interpolationStart, 1)
      return
    }
    if (next === DOUBLE_QUOTE && peek(input, 1) !== DOUBLE_QUOTE) {
      input.acceptToken(terms.interpolatedEnd, 1)
      return
    }
    let offset = 0
    while (true) {
      const char = peek(input, offset)
      if (char === -1) break
      if (isNewline(char)) {
        offset += char === CARRIAGE_RETURN && peek(input, offset + 1) === NEWLINE ? 2 : 1
        break
      }
      if (char === DOUBLE_QUOTE || char === LEFT_BRACE || char === RIGHT_BRACE) {
        if (peek(input, offset + 1) !== char) break
        offset += 2
      } else {
        offset++
      }
    }
    if (offset > 0) input.acceptToken(terms.interpolatedContent, offset)
  },
  { contextual: true },
)

function isMemberPosition(input: InputStream): boolean {
  let offset = -1
  while (isSpace(peek(input, offset))) offset--
  if (isNewline(peek(input, offset))) {
    if (peek(input, offset) === NEWLINE && peek(input, offset - 1) === CARRIAGE_RETURN) offset--
    const { start, end } = lineCodeEnd(input, offset)
    if (end === start) return false
    offset = end - 1
  }
  const before = peek(input, offset)
  if (before === EXCLAMATION) {
    return isIdentifierChar(peek(input, offset - 1)) || peek(input, offset - 1) === RIGHT_PAREN
  }
  return before === DOT
}

function isNamedArgument(input: InputStream, length: number): boolean {
  const after = skipSpace(input, length)
  return peek(input, after) === COLON && peek(input, after + 1) === EQUALS
}

function acceptsContextual(input: InputStream, word: string, length: number): boolean {
  const after = skipSpace(input, length)
  const nextWord = readWord(input, after).toLowerCase()
  switch (word) {
    case 'async':
    case 'iterator': {
      return methodPrefixes.has(nextWord)
    }
    case 'from':
    case 'aggregate': {
      const start = skipSpaceAndNewlines(input, length)
      if (peek(input, start) === LEFT_BRACKET) return true
      return (
        isIdentifierStart(input, start) && !reservedWords.has(readWord(input, start).toLowerCase())
      )
    }
    case 'custom': {
      return nextWord === 'event'
    }
    case 'order': {
      return nextWord === 'by'
    }
    case 'key': {
      return peek(input, after) === DOT || isIdentifierStart(input, after)
    }
    case 'await':
    case 'yield': {
      const char = peek(input, after)
      return char !== -1 && !isNewline(char) && !isOneOf(char, '=.,):!')
    }
    default: {
      return !isNamedArgument(input, length)
    }
  }
}

export const wordTokenizer: ExternalTokenizer = new ExternalTokenizer(
  (input, stack: Stack) => {
    const next = input.next
    if (
      (isLetter(next) || isDigit(next) || next === UNDERSCORE) &&
      stack.canShift(terms.labelDef) &&
      atLineStart(input)
    ) {
      const label = readWord(input, 0)
      const colon = skipSpace(input, label.length)
      if (
        (isLetter(next) ? !reservedWords.has(label.toLowerCase()) : /^\d+$/.test(label)) &&
        peek(input, colon) === COLON &&
        peek(input, colon + 1) !== EQUALS
      ) {
        input.acceptToken(terms.labelDef, label.length)
        return
      }
    }
    if (next === LEFT_BRACKET) {
      let offset = 1
      while (peek(input, offset) !== RIGHT_BRACKET) {
        const char = peek(input, offset)
        if (char === -1 || isNewline(char)) return
        offset++
      }
      if (offset > 1) input.acceptToken(terms.identifier, offset + 1)
      return
    }
    if (!isIdentifierStart(input, 0)) return
    const word = readWord(input, 0)
    const length = word.length
    const after = peek(input, length)
    if (
      isOneOf(after, '$%&@!#') &&
      !isIdentifierChar(peek(input, length + 1)) &&
      peek(input, length + 1) !== LEFT_BRACKET
    ) {
      input.acceptToken(terms.identifier, length + 1)
      return
    }
    const lower = word.toLowerCase()
    if (lower === 'end' && !isMemberPosition(input) && !isNamedArgument(input, length)) {
      const following = readWord(input, skipSpace(input, length)).toLowerCase()
      input.acceptToken(blockEnds.has(following) ? terms.endKw : terms.endStatementKw, length)
      return
    }
    if (
      lower === 'from' &&
      peek(input, skipSpaceAndNewlines(input, length)) === LEFT_BRACE &&
      stack.canShift(terms.fromBraceKw)
    ) {
      input.acceptToken(terms.fromBraceKw, length)
      return
    }
    const reserved = reservedWords.get(lower)
    if (reserved !== undefined) {
      const name = isMemberPosition(input) || isNamedArgument(input, length)
      input.acceptToken(name ? terms.identifier : reserved, length)
      return
    }
    const contextual = contextualWords.get(lower)
    if (
      contextual !== undefined &&
      !isMemberPosition(input) &&
      stack.canShift(contextual) &&
      acceptsContextual(input, lower, length)
    ) {
      input.acceptToken(contextual, length)
      return
    }
    input.acceptToken(terms.identifier, length)
  },
  { contextual: true },
)
