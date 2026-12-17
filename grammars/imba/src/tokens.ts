import { ContextTracker, ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  EOF,
  TAB,
  LF,
  SPACE,
  DOUBLE,
  HASH,
  PERCENT,
  SINGLE,
  PAREN_OPEN,
  PAREN_CLOSE,
  DOT,
  SLASH,
  COLON,
  LESS,
  EQUALS,
  BRACKET_OPEN,
  BACKSLASH,
  BRACKET_CLOSE,
  BACKTICK,
  BRACE_OPEN,
  BRACE_CLOSE,
  FLORIN,
} from './unicode.ts'

const TYPE_SCAN_CHARS = 1000
const LOOKAHEAD_MARGIN_CHARS = 26

const wordChar = /[\w$\u{80}-\u{9F}\u{A1}-\u{FEFE}\u{FF00}-\u{FFFF}]/u
const spaceChar = /[ \t\r\v\f\u{A0}\u{FEFF}]/u

function char(input: InputStream, i: number): string {
  const code = input.peek(i)
  return code === EOF ? '' : String.fromCharCode(code)
}

function isWord(input: InputStream, i: number): boolean {
  return wordChar.test(char(input, i))
}

function isSpace(input: InputStream, i: number): boolean {
  return spaceChar.test(char(input, i))
}

function isLineEnd(input: InputStream, i: number): boolean {
  const code = input.peek(i)
  return code === EOF || code === LF
}

function skipSpaces(input: InputStream, i: number): number {
  while (isSpace(input, i)) i++
  return i
}

function skipSpacesBack(input: InputStream, i = -1): number {
  while (isSpace(input, i)) i--
  return i
}

function text(input: InputStream, from: number, to: number): string {
  let result = ''
  for (let i = from; i < to; i++) result += char(input, i)
  return result
}

function isTriple(input: InputStream, code: number, i = 0): boolean {
  return input.peek(i) === code && input.peek(i + 1) === code && input.peek(i + 2) === code
}

function lineCommentAt(input: InputStream, i: number): boolean {
  const code = input.peek(i)
  if (code === HASH) return /^[\s!]?$/.test(char(input, i + 1))
  return code === SLASH && input.peek(i + 1) === SLASH && input.peek(i + 2) !== SLASH
}

function blockCommentEnd(input: InputStream, i: number): number {
  const isHash = isTriple(input, HASH, i) && input.peek(i + 3) !== HASH
  if (!isHash && !(input.peek(i) === SLASH && char(input, i + 1) === '*')) return 0
  i += isHash ? 3 : 2
  while (input.peek(i) !== EOF) {
    if (isHash ? isTriple(input, HASH, i) : char(input, i) === '*' && char(input, i + 1) === '/')
      return i + (isHash ? 3 : 2)
    i++
  }
  return i
}

function commentEnd(input: InputStream, i: number): number {
  if (!lineCommentAt(input, i)) return blockCommentEnd(input, i)
  while (!isLineEnd(input, i)) i++
  return char(input, i - 1) === '\r' ? i - 1 : i
}

interface Line {
  width: number
  start: number
}

function nextLine(input: InputStream, i = 0): Line {
  while (input.peek(i) === LF) {
    const lineStart = i + 1
    const start = skipSpaces(input, lineStart)
    i = start
    for (let end = commentEnd(input, i); end > 0; end = commentEnd(input, i)) {
      i = skipSpaces(input, end)
    }
    if (!isLineEnd(input, i)) return { width: start - lineStart, start }
  }
  return { width: -1, start: i }
}

function peekNextLine(input: InputStream): void {
  let i = skipSpaces(input, 0)
  for (let end = commentEnd(input, i); end > 0; end = commentEnd(input, i)) {
    i = skipSpaces(input, end)
  }
  if (i > 0 && input.peek(i) === LF) {
    input.peek(nextLine(input, i).start + LOOKAHEAD_MARGIN_CHARS)
  }
}

function isBlankLine(input: InputStream): boolean {
  let i = skipSpacesBack(input)
  if (isLineEnd(input, i)) return true
  while (!isLineEnd(input, i - 1)) i--
  return lineCommentAt(input, skipSpaces(input, i))
}

const Mode = {
  Code: 0,
  Style: 1,
  Selector: 2,
  Tag: 3,
  Value: 4,
  Class: 5,
  Object: 6,
} as const

interface Frame {
  from: number
  close: number
  width: number
  mode: number
  parent: Frame | null
  hash: number
}

const BLOCK = 0
const REGION = -1

function push(
  parent: Frame | null,
  from: number,
  close: number,
  mode: number,
  width = parent?.width ?? 0,
): Frame {
  const key = ((close + 1) * 0x10000 + mode) * 131 + width
  const hash = ((parent?.hash ?? 7) * 31 + key) % 0x7fffffff
  return { from, close, width, mode, parent, hash }
}

const pairs = new Map([
  [PAREN_OPEN, PAREN_CLOSE],
  [BRACKET_OPEN, BRACKET_CLOSE],
  [BRACE_OPEN, BRACE_CLOSE],
])

const openModes = new Map<number, number>([
  [terms.parenOpen, Mode.Code],
  [terms.callOpen, Mode.Code],
  [terms.styleParen, Mode.Style],
  [terms.selectorParen, Mode.Selector],
  [terms.bracketOpen, Mode.Code],
  [terms.indexOpen, Mode.Code],
  [terms.styleOpen, Mode.Style],
  [terms.selectorBracket, Mode.Selector],
  [terms.braceOpen, Mode.Code],
  [terms.interpolationOpen, Mode.Code],
])

const selectorTerms = new Set([
  terms.TagName,
  terms.ClassName,
  terms.IdName,
  terms.PseudoClassName,
  terms.MixinName,
  terms.Reference,
  terms.NestingSelector,
  terms.Combinator,
  terms.selectorComma,
  terms.selectorParen,
  terms.selectorBracket,
])

const stringModes = [
  [terms.singleQuote, terms.singleText, SINGLE, false],
  [terms.doubleQuote, terms.doubleText, DOUBLE, false],
  [terms.backtick, terms.templateText, BACKTICK, false],
  [terms.tripleSingle, terms.tripleSingleText, SINGLE, true],
  [terms.tripleDouble, terms.tripleDoubleText, DOUBLE, true],
] as const

const quoteModes = new Set<number>(stringModes.map(([open]) => open))

const framedNodes = new Set([
  terms.Block,
  terms.ClassBlock,
  terms.StyleBlock,
  terms.ParenthesizedExpression,
  terms.ArgList,
  terms.StyleParens,
  terms.ArrayExpression,
  terms.IndexExpression,
  terms.InlineStyle,
  terms.ObjectExpression,
  terms.Interpolation,
  terms.String,
  terms.Tag,
  terms.AttributeValue,
  terms.Selector,
  terms.StyleRule,
])

const closeTerms = new Set([terms.parenClose, terms.bracketClose, terms.braceClose])

function nearest(frame: Frame | null, isBracket: boolean): Frame | null {
  while (frame && (isBracket ? frame.close <= BLOCK : frame.close !== BLOCK)) frame = frame.parent
  return frame
}

function container(frame: Frame | null): Frame | null {
  while (frame?.close === REGION) frame = frame.parent
  return frame
}

function leave(frame: Frame | null, matches: (mode: number) => boolean): Frame | null {
  return frame?.close === REGION && matches(frame.mode) ? frame.parent : frame
}

export const frames: ContextTracker<Frame | null> = new ContextTracker<Frame | null>({
  start: null,
  shift(frame, term, stack, input) {
    const { next, pos } = input
    const mode = frame?.mode ?? Mode.Code
    if (mode === Mode.Style && selectorTerms.has(term)) {
      frame = push(frame, pos, REGION, Mode.Selector)
    }
    const openMode = openModes.get(term)
    if (openMode !== undefined) {
      const close = pairs.get(next)
      return close ? push(frame, pos, close, openMode) : frame
    }
    if (closeTerms.has(term)) {
      const bracket = nearest(frame, true)
      return bracket?.close === next ? bracket.parent : frame
    }
    if (quoteModes.has(term)) return push(frame, pos, REGION, term)
    switch (term) {
      case terms.indent: {
        if (next !== LF) return frame
        let blockMode: number = Mode.Code
        if (stack.canShift(terms.StyleName)) blockMode = Mode.Style
        else if (/[={]/.test(char(input, skipSpacesBack(input)))) blockMode = Mode.Object
        else if (stack.canShift(terms.SuperName)) blockMode = Mode.Class
        return push(frame, pos, BLOCK, blockMode, nextLine(input).width)
      }
      case terms.dedent:
        return nearest(frame, false)?.parent ?? null
      case terms.styleKeyword:
        return push(frame, pos, REGION, Mode.Style)
      case terms.mixinStart:
        return push(push(frame, pos, REGION, Mode.Style), pos, REGION, Mode.Selector)
      case terms.tagOpen:
        return push(frame, pos, REGION, Mode.Tag)
      case terms.tagAssign:
        return push(frame, pos, REGION, Mode.Value)
      case terms.endQuote:
        return leave(frame, (current) => quoteModes.has(current))
      case terms.tagClose:
        return leave(frame, (current) => current === Mode.Tag)
      case terms.valueEnd:
        return leave(frame, (current) => current === Mode.Value)
      case terms.selectorEnd:
        return leave(frame, (current) => current === Mode.Selector)
      default:
        return frame
    }
  },
  reduce(frame, term, stack, input) {
    if (framedNodes.has(term)) {
      while (frame && frame.from >= input.pos) frame = frame.parent
    }
    return frame
  },
  hash: (frame) => (frame ? frame.hash * 0x10000 : 0),
})

const words = new Map<string, number>()
for (const [term, list] of [
  [terms.Boolean, 'true false yes no'],
  [terms.Null, 'null nil undefined'],
  [terms.Self, 'self this super'],
  [terms.ArgumentName, 'arguments'],
  [terms.OperatorKeyword, 'and or not is isnt isa in of instanceof typeof delete'],
  [
    terms.ControlKeyword,
    'if elif else unless then switch try catch finally begin return throw break continue debugger await yield case',
  ],
  [terms.loopKeyword, 'for while until loop'],
  [terms.doKeyword, 'do'],
  [terms.Keyword, 'let const var extends static'],
  [terms.classKeyword, 'class'],
  [terms.methodKeyword, 'def'],
  [terms.exportKeyword, 'export'],
] as const) {
  for (const word of list.split(' ')) words.set(word, term)
}

const declarations =
  /^(?:class|tag|def|get|set|css|let|const|var|interface|mixin|extend|abstract|global|prop|attr|static)$/
const declarationPrefixes =
  /^(?:global|declare|local|extend|abstract|strict|export|default|protected|private)$/
const typePrefixes = /^(?:class|tag|interface|mixin|module|extends)$/
const fieldPrefixes = /^(?:prop|attr|static|declare|lazy|protected|private|@.*|\$\w+\$)$/
const bindingPrefixes = /^(?:let|const|var|for|own|catch|import|type)$/
const nonArguments =
  /^(?:and|or|is|isnt|isa|in|of|instanceof|if|elif|else|unless|then|for|while|until|when|by|as|from|extends|catch|finally)$/

function wordEnd(input: InputStream, start: number): number {
  let i = start
  if (!isWord(input, i)) return start
  while (isWord(input, i) || (char(input, i) === '-' && isWord(input, i + 1))) i++
  return char(input, i) === '?' ? i + 1 : i
}

function prefixLength(input: InputStream): number {
  const first = char(input, 0)
  if (!/[#@%]/.test(first)) return 0
  let length = 1
  if (first !== '%' && char(input, 1) === first) length++
  if (char(input, length) === '-') length++
  return isWord(input, length) ? length : 0
}

interface Before {
  code: number
  spaced: boolean
  word: string
  isLineStart: boolean
}

function readBefore(input: InputStream): Before {
  const end = skipSpacesBack(input)
  let start = end
  const code = input.peek(end)
  if (char(input, start) === '?') start--
  while (isWord(input, start) || (char(input, start) === '-' && isWord(input, start - 1))) start--
  let word = text(input, start + 1, end + 1)
  if (/[.@#%]/.test(char(input, start)) && input.peek(start - 1) !== DOT)
    word = char(input, start) + word
  return { code, spaced: end < -1, word, isLineStart: isLineEnd(input, end) }
}

function startsMember(input: InputStream): boolean {
  let end = skipSpacesBack(input)
  while (!isLineEnd(input, end)) {
    let start = end
    while (/[\w$@#%-]/.test(char(input, start))) start--
    if (!fieldPrefixes.test(text(input, start + 1, end + 1))) return false
    end = skipSpacesBack(input, start)
  }
  return true
}

function isMethodHeader(input: InputStream): boolean {
  let start = -1
  while (!isLineEnd(input, start)) start--
  return /^\s*(?:[\w$@]+\s+)*(?:def|set)\s(?!.*\sdo\b)/.test(text(input, start + 1, 0))
}

function followingWord(input: InputStream, end: number): string {
  const start = skipSpaces(input, end)
  return start > end ? text(input, start, wordEnd(input, start)) : ''
}

function startsTag(input: InputStream, i: number): boolean {
  return (
    input.peek(i) === LESS &&
    !/[\w\])]/.test(char(input, i - 1)) &&
    /[A-Z#.%$[{@>(]/i.test(char(input, i + 1))
  )
}

function startsArgument(input: InputStream, end: number): boolean {
  const start = skipSpaces(input, end)
  if (start === end) return false
  const next = char(input, start)
  if (/["'`{[(@]/.test(next)) return true
  const prefix = text(input, start, start + 5)
  if (/^!(?:in|isa?|of|instanceof)\b/.test(text(input, start, start + 12))) return false
  if (/^not\s+(?:in|of|isa|instanceof)\s/.test(text(input, start, start + 20))) return false
  if (/^(?:[-+!~]{1,2}[\w$(#"'.]|\.\d|\*[a-z_[]|\.{3}[\w$[{(])/i.test(prefix)) return true
  if (next === '<') return startsTag(input, start)
  if (next === '#' || next === ':') return isWord(input, start + 1)
  if (next === '/') return commentEnd(input, start) === 0 && regexLength(input, start) > 0
  const word = text(input, start, wordEnd(input, start))
  return word !== '' && !nonArguments.test(word) && !(word === 'do' && isMethodHeader(input))
}

function typeLength(input: InputStream, start: number, isGeneric: boolean): number {
  const stack: string[] = []
  let i = start
  for (; i < TYPE_SCAN_CHARS; i++) {
    const next = char(input, i)
    const close = stack.at(-1)
    if (!next || (next === '\n' && (isGeneric || !close))) break
    if (next === close) {
      stack.pop()
      if (isGeneric && stack.length === 0) return i + 1
    } else if (close === '"' || close === "'") continue
    else if (/["']/.test(next)) stack.push(next)
    else if (/[([{<]/.test(next)) stack.push(')]}>'['([{<'.indexOf(next)])
    else if (!close && /[)\]}>=\s.,:+]/.test(next)) break
  }
  return isGeneric || stack.length > 0 ? 0 : i
}

function regexLength(input: InputStream, start = 0): number {
  let i = start + 1
  if (isTriple(input, SLASH, start)) {
    i = start + 3
    while (!isTriple(input, SLASH, i)) if (input.peek(i++) === EOF) return 0
    i += 3
  } else {
    if (/^[\s=/]?$/.test(char(input, i))) return 0
    for (let isSet = false; isSet || input.peek(i) !== SLASH; i++) {
      if (input.peek(i) === BACKSLASH) i++
      else if (input.peek(i) === BRACKET_OPEN) isSet = true
      else if (input.peek(i) === BRACKET_CLOSE) isSet = false
      if (isLineEnd(input, i)) return 0
    }
    i++
  }
  while (/[a-z]/.test(char(input, i))) i++
  return /\w/.test(char(input, i)) ? 0 : i - start
}

function allowsRegex(input: InputStream, { code, spaced, word, isLineStart }: Before): boolean {
  if (isLineStart) return true
  if (/^(?:\d|(?:true|false|yes|no)$)/.test(word)) return false
  const last = String.fromCharCode(code)
  if (!spaced) return !/[\w$)\]}"'`?!/]/.test(last)
  const end = skipSpacesBack(input)
  return last !== ']' && last !== '/' && !(/[+-]/.test(last) && char(input, end - 1) === last)
}

function propertyLength(input: InputStream, start: number): number {
  let i = start
  while (/[\w\-$@.!#^]/.test(char(input, i))) i++
  if (i === start) return 0
  if (input.peek(i) === COLON && input.peek(i + 1) !== COLON) return i - start
  return input.peek(skipSpaces(input, i)) === EQUALS ? i - start : 0
}

function numberLength(input: InputStream): number {
  const source = text(input, 0, 2)
  let i = char(input, 0) === '-' ? 1 : 0
  if (/^0[xob]/i.test(source)) {
    i = 2
    while (/[\da-f_]/i.test(char(input, i))) i++
    return i
  }
  while (/[\d_]/.test(char(input, i))) i++
  if (input.peek(i) === DOT && /\d/.test(char(input, i + 1))) {
    i++
    while (/[\d_]/.test(char(input, i))) i++
  }
  const sign = /[+-]/.test(char(input, i + 1)) ? 2 : 1
  if (/e/i.test(char(input, i)) && /\d/.test(char(input, i + sign))) {
    i += sign
    while (/\d/.test(char(input, i))) i++
  }
  return i
}

const operators =
  /^(?:[-=]=>|!&(?=\s)|\?\?=|[&|~^]?=\?|[&|~^]=|===|---|->|=>|\/>|!==|\*\*=?|[-+*/%<>!?=]=|=<|>>>=?|\+\+|--|::|&&=?|\|\|=?|<<=?|>>=?|\?\.|\?\?|\.{2,3}|.)/
const compareOperators = /^(?:[!=]==?|[<>]=?)$/

function acceptOperator(input: InputStream): void {
  const operator = operators.exec(text(input, 0, 4))?.[0]
  if (!operator || !/^[-+*/%<>&|^!?=~.@:\\]/.test(operator)) return
  let term: number = terms.Operator
  if (compareOperators.test(operator)) term = terms.CompareOp
  else if (/^.*[^=]?=[?<]?$/.test(operator)) term = terms.AssignOp
  else if (/^(?:&&|\|\||\?\?|!)$/.test(operator)) term = terms.LogicOp
  else if (/^(?:[-+*/%]|\*\*|\+\+|--)$/.test(operator)) term = terms.ArithOp
  input.acceptToken(term, operator.length)
}

function readString(input: InputStream, string: (typeof stringModes)[number]): void {
  const [, term, quote, isTripleQuote] = string
  const isPlain = term === terms.tripleSingleText
  let i = 0
  while (input.peek(i) !== EOF) {
    const next = input.peek(i)
    const isEnd = isTripleQuote ? isTriple(input, quote, i) : next === quote
    const isEscape = !isPlain && next === BACKSLASH && input.peek(i + 1) !== EOF
    const isOpen = next === BRACE_OPEN && quote !== SINGLE
    if (isEnd || isEscape || isOpen) {
      if (i > 0) break
      if (isEnd) input.acceptToken(terms.endQuote, isTripleQuote ? 3 : 1)
      else if (isEscape) input.acceptToken(terms.Escape, 2)
      else input.acceptToken(terms.interpolationOpen, 1)
      return
    }
    i++
    if (next === LF) break
  }
  if (i > 0) input.acceptToken(term, i)
}

function openString(input: InputStream): boolean {
  const isLong = isTriple(input, input.next)
  if (input.next === SINGLE) {
    input.acceptToken(isLong ? terms.tripleSingle : terms.singleQuote, isLong ? 3 : 1)
  } else if (input.next === DOUBLE) {
    input.acceptToken(isLong ? terms.tripleDouble : terms.doubleQuote, isLong ? 3 : 1)
  } else if (input.next === BACKTICK) {
    input.acceptToken(terms.backtick, 1)
  } else return false
  return true
}

function closeBracket(input: InputStream, stack: Stack): boolean {
  const { next } = input
  if (next !== PAREN_CLOSE && next !== BRACKET_CLOSE && next !== BRACE_CLOSE) return false
  const frame = stack.context as Frame | null
  if (container(frame)?.close === BLOCK && nearest(frame, true)?.close === next) {
    input.acceptToken(terms.dedent, 0)
  } else if (next === PAREN_CLOSE) input.acceptToken(terms.parenClose, 1)
  else if (next === BRACKET_CLOSE) input.acceptToken(terms.bracketClose, 1)
  else input.acceptToken(terms.braceClose, 1)
  return true
}

const continuer = /^(?:,|\??\.(?![\d.])|(?:&&|\|\||and|or)\s)/
const unfinished =
  /\S[^\S\n]+(?:[-+*/%^|&]|\*\*|<<|>>|[=!]==?|[<>]=|is|isnt|in|of|isa|not|typeof|delete|new|throw|extends)$/

function continues(input: InputStream, start: number): boolean {
  if (continuer.test(text(input, start, start + 4))) return true
  const end = skipSpacesBack(input) + 1
  return unfinished.test(text(input, end - 14, end))
}

function readLineEnd(input: InputStream, stack: Stack): void {
  if (input.next === LF && isBlankLine(input)) {
    input.acceptToken(terms.blankLine, 1)
    return
  }
  const { width, start } = nextLine(input)
  const frame = stack.context as Frame | null
  const block = nearest(frame, false)
  if (block && width < block.width) {
    input.acceptToken(terms.dedent, 0)
    return
  }
  if (input.next === EOF) return
  if (frame?.mode !== Mode.Style && continues(input, start)) {
    input.acceptToken(terms.continuation, 1)
  } else if (width > (frame?.width ?? 0) && stack.canShift(terms.indent)) {
    input.acceptToken(terms.indent, 1)
  } else input.acceptToken(stack.canShift(terms.newline) ? terms.newline : terms.softBreak, 1)
}

function nameLength(input: InputStream, start: number): number {
  let i = start
  while (/[\w\-$\u{80}-\u{FFFF}]/u.test(char(input, i)) || input.peek(i) === BACKSLASH) {
    i += input.peek(i) === BACKSLASH && !isLineEnd(input, i + 1) ? 2 : 1
  }
  return i
}

function readSelector(input: InputStream, stack: Stack): void {
  const canEnd = stack.canShift(terms.selectorEnd)
  const { next } = input
  if (isSpace(input, 0)) {
    const end = skipSpaces(input, 0)
    const isEnd =
      isLineEnd(input, end) || lineCommentAt(input, end) || propertyLength(input, end) > 0
    if (canEnd && isEnd) input.acceptToken(terms.selectorEnd, 0)
    else input.acceptToken(terms.selectorSpace, end)
    return
  }
  if (canEnd && (isLineEnd(input, 0) || /[={)\]}]/.test(char(input, 0)))) {
    input.acceptToken(terms.selectorEnd, 0)
    return
  }
  if (next === LF) {
    input.acceptToken(terms.selectorSpace, 1)
    return
  }
  if (closeBracket(input, stack) || openString(input)) return
  if (stack.canShift(terms.selectorOperator)) {
    if (/[=~^$*|!]/.test(char(input, 0)) && !isWord(input, 1)) {
      input.acceptToken(terms.selectorOperator, input.peek(1) === EQUALS ? 2 : 1)
    } else if (next === EQUALS) input.acceptToken(terms.selectorOperator, 1)
    else {
      const end = nameLength(input, 0)
      const isValue = input.peek(-1) === EQUALS
      if (end > 0) input.acceptToken(isValue ? terms.ValueName : terms.AttributeName, end)
    }
    return
  }
  const first = char(input, 0)
  if (first === '(') input.acceptToken(terms.selectorParen, 1)
  else if (first === '[') input.acceptToken(terms.selectorBracket, 1)
  else if (first === ',') input.acceptToken(terms.selectorComma, 1)
  else if (first === '&') input.acceptToken(terms.NestingSelector, 1)
  else if (first === '*') input.acceptToken(terms.TagName, 1)
  else if (first === '.') input.acceptToken(terms.ClassName, nameLength(input, 1))
  else if (first === '#') input.acceptToken(terms.IdName, nameLength(input, 1))
  else if (first === '%') input.acceptToken(terms.MixinName, nameLength(input, 1))
  else if (first === '$') input.acceptToken(terms.Reference, nameLength(input, 1))
  else if (/[@:!^]/.test(first)) {
    let i = 1
    while (/[@:!^.<>]/.test(char(input, i))) i++
    input.acceptToken(terms.PseudoClassName, nameLength(input, i))
  } else if (/[>+~/|]/.test(first)) {
    let i = 1
    while (/[>+~/|]/.test(char(input, i))) i++
    input.acceptToken(terms.Combinator, i)
  } else {
    const percentage = /^[\d.]+%/.exec(text(input, 0, 8))
    const end = percentage ? percentage[0].length : nameLength(input, 0)
    if (end > 0) input.acceptToken(terms.TagName, end)
  }
}

function tagNameLength(input: InputStream, start: number): number {
  let end = start
  while (/[\w-]/.test(char(input, end))) end++
  return end > start && input.peek(end) === COLON && /[A-Z_\-$]/i.test(char(input, end + 1))
    ? tagNameLength(input, end + 1)
    : end
}

function readTag(input: InputStream, stack: Stack): void {
  const first = char(input, 0)
  if (/\s/.test(first) || isSpace(input, 0)) {
    const block = nearest(stack.context as Frame | null, false)
    if (input.next === LF && block && nextLine(input).width < block.width) {
      input.acceptToken(terms.dedent, 0)
      return
    }
    let i = 1
    while (isSpace(input, i)) i++
    input.acceptToken(terms.tagSpace, i)
    return
  }
  const comment = commentEnd(input, 0)
  if (comment > 0) {
    input.acceptToken(terms.tagComment, comment)
    return
  }
  const pair = text(input, 0, 2)
  if (pair === '/>' || pair === '->' || pair === '=>') {
    input.acceptToken(terms.tagClose, 2)
    return
  }
  if (first === '>') input.acceptToken(terms.tagClose, 1)
  else if (first === '=') input.acceptToken(terms.tagAssign, 1)
  else if (first === '[') input.acceptToken(terms.styleOpen, 1)
  else if (first === '(') input.acceptToken(terms.callOpen, 1)
  else if (first === '{') input.acceptToken(terms.interpolationOpen, 1)
  else if (first === '%') input.acceptToken(terms.MixinName, nameLength(input, 1))
  else if (first === '#') input.acceptToken(terms.IdName, nameLength(input, 1))
  else if (first === '$') input.acceptToken(terms.Reference, nameLength(input, 1))
  else if (first === '@' || first === ':') input.acceptToken(terms.EventName, nameLength(input, 1))
  else if (first === '.') {
    const end = nameLength(input, /[!@]/.test(char(input, 1)) ? 2 : 1)
    input.acceptToken(stack.canShift(terms.Modifier) ? terms.Modifier : terms.ClassName, end)
  } else {
    const end = tagNameLength(input, 0)
    if (end === 0) return
    const before = input.peek(-1)
    if (before === LESS) {
      input.acceptToken(text(input, 0, end) === 'self' ? terms.Self : terms.TagName, end)
    } else if (/\s/.test(char(input, -1))) input.acceptToken(terms.AttributeName, end)
    else input.acceptToken(stack.canShift(terms.Modifier) ? terms.Modifier : terms.ClassName, end)
  }
}

function startsSelector(input: InputStream): boolean {
  const end = skipSpacesBack(input)
  return isLineEnd(input, end) || text(input, end - 2, end + 1) === 'css'
}

function readStyle(input: InputStream, stack: Stack): void {
  const first = char(input, 0)
  if (propertyLength(input, 0) > 0) {
    let end = nameLength(input, 0)
    if (end > 0) input.acceptToken(terms.StyleName, end)
    else {
      while (/[@.!#^]/.test(char(input, end))) end++
      input.acceptToken(terms.StyleModifier, nameLength(input, end))
    }
    return
  }
  if (stack.canShift(terms.TagName) && startsSelector(input)) {
    readSelector(input, stack)
    return
  }
  if (closeBracket(input, stack) || openString(input)) return
  const previous = char(input, -1)
  if (first === ':') input.acceptToken(terms.styleColon, 1)
  else if (first === '=') input.acceptToken(terms.styleAssign, 1)
  else if (first === ',') input.acceptToken(terms.comma, 1)
  else if (first === ';') input.acceptToken(terms.semicolon, 1)
  else if (first === '{') input.acceptToken(terms.interpolationOpen, 1)
  else if (first === '(') input.acceptToken(terms.styleParen, 1)
  else if (first === '#') input.acceptToken(terms.ColorLiteral, nameLength(input, 1))
  else if (/^-?\.?\d/.test(text(input, 0, 3))) {
    input.acceptToken(terms.Number, numberLength(input))
  } else if (/[%A-Z]/i.test(first) && /[\d)}]/.test(previous)) {
    input.acceptToken(terms.Unit, first === '%' ? 1 : nameLength(input, 0))
  } else if (/[@.]/.test(first) && isWord(input, 1)) {
    input.acceptToken(terms.StyleModifier, nameLength(input, 1))
  } else if (nameLength(input, 0) > 0 && !/^-(?:[^\w\-$]|$)/.test(text(input, 0, 2))) {
    const end = nameLength(input, 0)
    if (input.peek(end) === PAREN_OPEN) {
      let close = end
      while (!isLineEnd(input, close) && input.peek(close) !== PAREN_CLOSE) close++
      if (text(input, 0, end) === 'url' && !isLineEnd(input, close))
        input.acceptToken(terms.URL, close + 1)
      else input.acceptToken(terms.StyleFunction, end)
    } else if (first === '$' || text(input, 0, 2) === '--') {
      input.acceptToken(terms.StyleVariable, end)
    } else input.acceptToken(terms.ValueName, end)
  } else if (/[<>]/.test(first)) input.acceptToken(terms.CompareOp, char(input, 1) === '=' ? 2 : 1)
  else if (/[-+*/%&|!^~?@.]/.test(first)) input.acceptToken(terms.StyleOperator, 1)
}

function keywordTerm(input: InputStream, stack: Stack, name: string, before: Before): number {
  const end = name.length
  const next = followingWord(input, end)
  const { word, isLineStart } = before
  const isMember = stack.canShift(terms.memberKeyword)
  const isClassMember = stack.canShift(terms.FieldName)
  const frame = container(stack.context as Frame | null)
  switch (name) {
    case 'own':
      return word === 'for' ? terms.ControlKeyword : 0
    case 'get':
    case 'set': {
      const target = skipSpaces(input, end)
      const isNamed = target > end && /[\w$[#@]/.test(char(input, target))
      return isNamed &&
        (isClassMember || (isLineStart && (isMember || frame?.mode === Mode.Object)))
        ? terms.methodKeyword
        : 0
    }
    case 'constructor':
      return isClassMember && isLineStart ? terms.constructorKeyword : 0
    case 'attr':
    case 'prop':
      return isClassMember ? terms.memberKeyword : 0
    case 'declare':
    case 'lazy':
    case 'protected':
    case 'private':
      if (isClassMember && isLineStart && /^\s[\w$#@]/.test(text(input, end, end + 2)))
        return terms.Keyword
      return declarations.test(next) ? terms.Keyword : 0
    case 'global':
    case 'local':
    case 'abstract':
    case 'strict':
      return declarations.test(next) ? terms.Keyword : 0
    case 'css':
      return /^\s?$/.test(char(input, end)) ? terms.styleKeyword : 0
    case 'tag':
      return /^\w/.test(next) &&
        (isLineStart || /^@|^\W?$/.test(word) || declarationPrefixes.test(word))
        ? terms.classKeyword
        : 0
    case 'mixin':
      return /^ ?$/.test(char(input, end)) ? terms.classKeyword : 0
    case 'interface':
      return /^(?:global|export|default|declare)$/.test(word) ? terms.classKeyword : 0
    case 'module':
      return /^[a-z]/i.test(next) ? terms.Keyword : 0
    case 'extend':
      if (/^(?:class|tag|interface|mixin)$/.test(next)) return terms.Keyword
      return next ? terms.extendKeyword : 0
    case 'import':
      return /[(.]/.test(char(input, end)) || word === 'await' ? terms.Keyword : terms.importKeyword
    case 'type':
      return word === 'import' ? terms.Keyword : 0
    case 'default':
      return word === 'export' ? terms.Keyword : 0
    case 'from':
      return stack.canShift(terms.fromKeyword) && /["']/.test(char(input, skipSpaces(input, end)))
        ? terms.fromKeyword
        : 0
    case 'as':
      return /^\s[\w$@{]/.test(text(input, end, end + 2)) &&
        /[\w$*?]/.test(String.fromCharCode(before.code))
        ? terms.Keyword
        : 0
    case 'new': {
      const target = skipSpaces(input, end)
      return target > end && /[\w$(<#]/.test(char(input, target)) ? terms.OperatorKeyword : 0
    }
    case 'when':
    case 'by':
      if (isLineStart) {
        const isCase = !/^[=.,]?$/.test(char(input, skipSpaces(input, end)))
        return name === 'when' && isCase ? terms.ControlKeyword : 0
      }
      return stack.canShift(terms.guardKeyword) ? terms.guardKeyword : 0
    default:
      return words.get(name) ?? 0
  }
}

function isKey(input: InputStream, stack: Stack, end: number): boolean {
  const i = skipSpaces(input, end)
  return (
    input.peek(i) === COLON && input.peek(i + 1) !== COLON && !stack.canShift(terms.ternaryColon)
  )
}

function readWord(input: InputStream, stack: Stack, before: Before): void {
  const end = wordEnd(input, 0)
  if (!before.spaced && /^\.?\d/.test(before.word) && stack.canShift(terms.Unit)) {
    input.acceptToken(terms.Unit, end)
    return
  }
  if (input.peek(-1) === PAREN_CLOSE) {
    input.acceptToken(terms.Unit, end)
    return
  }
  const isMember =
    input.peek(-1) === DOT &&
    (input.peek(-2) !== DOT || (input.peek(-3) !== DOT && /\S/.test(char(input, -3))))
  if (isMember) {
    input.acceptToken(terms.PropertyName, end)
    return
  }
  if (stack.canShift(terms.DefinitionName)) {
    input.acceptToken(terms.DefinitionName, end)
    return
  }
  const { word } = before
  if (/^(?:prop|attr)$/.test(word) && stack.canShift(terms.FieldName) && startsMember(input)) {
    input.acceptToken(terms.FieldName, end)
    return
  }
  const name = text(input, 0, end)
  if (isKey(input, stack, end) && !(name === 'css' && input.peek(end + 1) === COLON)) {
    input.acceptToken(terms.PropertyName, end)
    return
  }
  const keyword = keywordTerm(input, stack, name, before)
  if (keyword && stack.canShift(keyword)) {
    input.acceptToken(keyword, end)
    return
  }
  const isValue = (stack.context as Frame | null)?.mode === Mode.Value
  const follower = char(input, end)
  const isCall =
    follower === '(' ||
    (follower === '!' && input.peek(end + 1) !== EQUALS) ||
    follower === '`' ||
    (!isValue && !bindingPrefixes.test(word) && startsArgument(input, end))
  let term: number = isCall ? terms.FunctionName : terms.VariableName
  if (/^\$\w+\$$/.test(name)) term = terms.EnvironmentFlag
  else if (startsMember(input) && stack.canShift(terms.FieldName)) term = terms.FieldName
  else if (before.code === LESS && stack.canShift(terms.SuperName)) term = terms.SuperName
  else if (typePrefixes.test(word) || /^[A-Z](?:$|.*[a-z])/.test(name)) term = terms.TypeName
  else if (/^\$\d$/.test(name)) term = terms.ArgumentName
  input.acceptToken(term, end)
}

function readPrefixed(input: InputStream, stack: Stack, length: number, before: Before): boolean {
  const end = wordEnd(input, length)
  const first = char(input, 0)
  const isMember = input.peek(-1) === DOT
  if (!isMember && stack.canShift(terms.DefinitionName))
    input.acceptToken(terms.DefinitionName, end)
  else if (first === '#') input.acceptToken(terms.PrivateName, end)
  else if (first === '@') input.acceptToken(isMember ? terms.PropertyName : terms.Decorator, end)
  else if ((before.isLineStart || before.word === 'export') && stack.canShift(terms.mixinStart)) {
    input.acceptToken(terms.mixinStart, end)
  } else if (before.spaced || !/[\w)]/.test(char(input, -1)))
    input.acceptToken(terms.MixinName, end)
  else return false
  return true
}

const amperCall = /^&(?:\s*[,)}\].><=%^]|\s+(?:is|isnt|in|not|isa)\b|[[(])/

function readPunctuation(input: InputStream, stack: Stack, before: Before): void {
  const first = char(input, 0)
  const previous = char(input, -1)
  const second = char(input, 1)
  const isAttached = /[\w$)\]}"'`?!>]/.test(previous)
  switch (first) {
    case '(': {
      const isCall =
        isAttached && (!words.has(before.word) || /^(?:super|do|self|this)$/.test(before.word))
      input.acceptToken(isCall ? terms.callOpen : terms.parenOpen, 1)
      return
    }
    case '[':
      input.acceptToken(isAttached ? terms.indexOpen : terms.bracketOpen, 1)
      return
    case '{':
      input.acceptToken(terms.braceOpen, 1)
      return
    case ',':
      input.acceptToken(terms.comma, 1)
      return
    case ';':
      input.acceptToken(terms.semicolon, 1)
      return
    case '.':
      if (second === '.') break
      input.acceptToken(terms.dot, 1)
      return
    case ':':
      if (stack.canShift(terms.ternaryColon)) input.acceptToken(terms.ternaryColon, 1)
      else if (
        isWord(input, 1) &&
        (before.isLineStart || before.spaced || /[([=]/.test(previous)) &&
        !/[\w$?"'`\])}]/.test(String.fromCharCode(before.code))
      ) {
        input.acceptToken(terms.Symbol, wordEnd(input, 1))
      } else input.acceptToken(terms.colon, 1)
      return
    case '?':
      if (/[.?=]/.test(second) || !stack.canShift(terms.question)) break
      input.acceptToken(terms.question, 1)
      return
    case '|':
      if (stack.canShift(terms.paramClose)) input.acceptToken(terms.paramClose, 1)
      else if (second !== '|' && (before.word === 'do' || previous === '('))
        input.acceptToken(terms.paramOpen, 1)
      else break
      return
    case '&':
      if (!amperCall.test(text(input, 0, 10)) || (second === '=' && char(input, 2) !== '=')) break
      input.acceptToken(terms.BlockReference, 1)
      return
    case '\\': {
      const end = typeLength(input, 1, false)
      if (end > 1) input.acceptToken(terms.TypeAnnotation, end)
      else input.acceptToken(terms.Operator, 1)
      return
    }
    case '<': {
      if (startsTag(input, 0)) {
        input.acceptToken(terms.tagOpen, 1)
        return
      }
      const end = /[\w\])]/.test(previous) ? typeLength(input, 0, true) : 0
      if (end === 0) break
      input.acceptToken(terms.TypeArguments, end)
      return
    }
    case '%':
      if (!/[\d)]/.test(previous) || !stack.canShift(terms.Unit)) break
      input.acceptToken(terms.Unit, 1)
      return
  }
  acceptOperator(input)
}

function readCode(input: InputStream, stack: Stack): void {
  if (closeBracket(input, stack) || openString(input)) return
  const before = readBefore(input)
  const first = char(input, 0)
  if (/\d/.test(first) || (/[-.]/.test(first) && /^-?\.?\d/.test(text(input, 0, 3)))) {
    if (/\d/.test(first) || before.isLineStart || !/[\w$)\]}?"'`.]/.test(char(input, -1))) {
      input.acceptToken(terms.Number, numberLength(input))
      return
    }
  }
  if (input.next === SLASH && allowsRegex(input, before)) {
    const end = regexLength(input)
    if (end > 0) {
      input.acceptToken(terms.RegExp, end)
      return
    }
  }
  const length = prefixLength(input)
  const isRemainder = input.next === PERCENT && !before.spaced && /\d/.test(char(input, -1))
  if (length > 0 && !isRemainder && readPrefixed(input, stack, length, before)) return
  if (input.next === FLORIN) input.acceptToken(terms.doKeyword, 1)
  else if (isWord(input, 0)) readWord(input, stack, before)
  else readPunctuation(input, stack, before)
}

export const tokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const mode = (stack.context as Frame | null)?.mode ?? Mode.Code
    const string = stringModes.find(([open]) => open === mode)
    if (string) {
      readString(input, string)
      return
    }
    if (mode === Mode.Selector) {
      readSelector(input, stack)
      return
    }
    if (mode === Mode.Value && /^(?:[\s>]|\/>|$)/.test(text(input, 0, 2))) {
      input.acceptToken(terms.valueEnd, 0)
      return
    }
    if (mode === Mode.Tag) {
      readTag(input, stack)
      return
    }
    peekNextLine(input)
    if (input.next === LF || input.next === EOF) {
      readLineEnd(input, stack)
      return
    }
    if (input.next === SPACE || input.next === TAB || isSpace(input, 0)) return
    const comment = commentEnd(input, 0)
    if (comment > 0) input.acceptToken(terms.Comment, comment)
    else if (mode === Mode.Style) readStyle(input, stack)
    else readCode(input, stack)
  },
  { contextual: true },
)
