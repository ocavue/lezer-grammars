import type { InputStream, Stack } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  TAB,
  NEWLINE,
  CARRIAGE_RETURN,
  SPACE,
  EXCLAMATION,
  DOUBLE_QUOTE,
  DOLLAR,
  PERCENT,
  SINGLE_QUOTE,
  PAREN_OPEN,
  PAREN_CLOSE,
  ASTERISK,
  COMMA,
  MINUS,
  DOT,
  SLASH,
  ZERO,
  SEVEN,
  NINE,
  COLON,
  SEMICOLON,
  LESS_THAN,
  EQUALS,
  GREATER_THAN,
  QUESTION,
  UPPER_A,
  UPPER_F,
  UPPER_Z,
  BRACKET_OPEN,
  BACKSLASH,
  BRACKET_CLOSE,
  UNDERSCORE,
  BACKTICK,
  LOWER_A,
  LOWER_E,
  LOWER_F,
  LOWER_N,
  LOWER_R,
  LOWER_S,
  LOWER_T,
  LOWER_U,
  LOWER_V,
  LOWER_X,
  LOWER_Z,
  BRACE_OPEN,
  BRACE_CLOSE,
  TILDE,
  DELETE,
  BYTE_ORDER_MARK,
} from './unicode.ts'

const PAREN_SCAN_CHARS = 10_000
const TYPE_SCAN_CHARS = 3000

const reservedWords = new Map<string, number>([
  ['abstract', terms.abstractKeyword],
  ['as', terms.asKeyword],
  ['async', terms.asyncKeyword],
  ['await', terms.awaitKeyword],
  ['break', terms.breakKeyword],
  ['case', terms.caseKeyword],
  ['catch', terms.catchKeyword],
  ['class', terms.classKeyword],
  ['clone', terms.cloneKeyword],
  ['concurrent', terms.concurrentKeyword],
  ['const', terms.constKeyword],
  ['continue', terms.continueKeyword],
  ['ctx', terms.ctxKeyword],
  ['default', terms.defaultKeyword],
  ['delay', terms.delayKeyword],
  ['do', terms.doKeyword],
  ['echo', terms.echoKeyword],
  ['else', terms.elseKeyword],
  ['empty', terms.emptyKeyword],
  ['eval', terms.evalKeyword],
  ['extends', terms.extendsKeyword],
  ['final', terms.finalKeyword],
  ['finally', terms.finallyKeyword],
  ['for', terms.forKeyword],
  ['foreach', terms.foreachKeyword],
  ['function', terms.functionKeyword],
  ['if', terms.ifKeyword],
  ['implements', terms.implementsKeyword],
  ['include', terms.includeKeyword],
  ['include_once', terms.includeOnceKeyword],
  ['inout', terms.inoutKeyword],
  ['interface', terms.interfaceKeyword],
  ['isset', terms.issetKeyword],
  ['lateinit', terms.lateinitKeyword],
  ['list', terms.listKeyword],
  ['module', terms.moduleKeyword],
  ['named', terms.namedKeyword],
  ['nameof', terms.nameofKeyword],
  ['namespace', terms.namespaceKeyword],
  ['new', terms.newKeyword],
  ['package', terms.packageKeyword],
  ['print', terms.printKeyword],
  ['private', terms.privateKeyword],
  ['protected', terms.protectedKeyword],
  ['public', terms.publicKeyword],
  ['readonly', terms.readonlyKeyword],
  ['require', terms.requireKeyword],
  ['require_once', terms.requireOnceKeyword],
  ['required', terms.requiredKeyword],
  ['return', terms.returnKeyword],
  ['shape', terms.shapeKeyword],
  ['static', terms.staticKeyword],
  ['switch', terms.switchKeyword],
  ['throw', terms.throwKeyword],
  ['trait', terms.traitKeyword],
  ['try', terms.tryKeyword],
  ['tuple', terms.tupleKeyword],
  ['unset', terms.unsetKeyword],
  ['use', terms.useKeyword],
  ['using', terms.usingKeyword],
  ['var', terms.varKeyword],
  ['while', terms.whileKeyword],
  ['yield', terms.yieldKeyword],
])

const contextualWords = new Map<string, number>([
  ['absent', terms.absentKeyword],
  ['attribute', terms.attributeKeyword],
  ['category', terms.categoryKeyword],
  ['children', terms.childrenKeyword],
  ['darray', terms.darrayKeyword],
  ['dict', terms.dictKeyword],
  ['enum', terms.enumKeyword],
  ['fallthrough', terms.fallthroughKeyword],
  ['file', terms.fileKeyword],
  ['internal', terms.internalKeyword],
  ['is', terms.isKeyword],
  ['keyset', terms.keysetKeyword],
  ['match', terms.matchKeyword],
  ['newctx', terms.newctxKeyword],
  ['newtype', terms.newtypeKeyword],
  ['null', terms.nullKeyword],
  ['optional', terms.optionalKeyword],
  ['parent', terms.parentKeyword],
  ['reify', terms.reifyKeyword],
  ['self', terms.selfKeyword],
  ['super', terms.superKeyword],
  ['this', terms.thisKeyword],
  ['type', terms.typeKeyword],
  ['varray', terms.varrayKeyword],
  ['vec', terms.vecKeyword],
  ['where', terms.whereKeyword],
  ['with', terms.withKeyword],
  ['xhp', terms.xhpKeyword],
])

const predefinedTypes = new Set([
  'arraykey',
  'binary',
  'bool',
  'boolean',
  'classname',
  'double',
  'dynamic',
  'float',
  'int',
  'integer',
  'mixed',
  'noreturn',
  'nothing',
  'null',
  'num',
  'real',
  'resource',
  'string',
  'this',
  'void',
])

const NO_QUOTE = -2
const UNCLOSED = -1

const castTypes = new Set([
  'binary',
  'bool',
  'boolean',
  'double',
  'float',
  'int',
  'integer',
  'real',
  'string',
])

const collectionWords = new Set(['darray', 'dict', 'keyset', 'varray', 'vec'])

const declarationWords = new Set(['enum', 'internal', 'newctx', 'newtype', 'type', 'xhp'])

const contextual = { contextual: true }

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isNameStart(char: number): boolean {
  return (
    (char >= LOWER_A && char <= LOWER_Z) ||
    (char >= UPPER_A && char <= UPPER_Z) ||
    char === UNDERSCORE ||
    (char >= DELETE && char !== BYTE_ORDER_MARK)
  )
}

function isDigit(char: number): boolean {
  return char >= ZERO && char <= NINE
}

function isNameChar(char: number): boolean {
  return isNameStart(char) || isDigit(char)
}

function isHexDigit(char: number): boolean {
  return (
    isDigit(char) || (char >= LOWER_A && char <= LOWER_F) || (char >= UPPER_A && char <= UPPER_F)
  )
}

function isNewline(char: number): boolean {
  return char === NEWLINE || char === CARRIAGE_RETURN
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || isNewline(char) || char === BYTE_ORDER_MARK
}

function nameEnd(input: InputStream, offset: number): number {
  while (isNameChar(peek(input, offset))) offset++
  return offset
}

function xhpNameEnd(input: InputStream, offset: number): number {
  let end = nameEnd(input, offset)
  while (
    (peek(input, end) === COLON || peek(input, end) === MINUS) &&
    isNameStart(peek(input, end + 1))
  ) {
    end = nameEnd(input, end + 1)
  }
  return end
}

function readText(input: InputStream, from: number, to: number): string {
  let text = ''
  for (let i = from; i < to; i++) text += String.fromCharCode(peek(input, i))
  return text
}

function commentEnd(input: InputStream, offset: number): number {
  if (peek(input, offset) !== SLASH) return offset
  const second = peek(input, offset + 1)
  if (second === SLASH) {
    offset += 2
    while (peek(input, offset) !== -1 && !isNewline(peek(input, offset))) offset++
    return offset
  }
  if (second !== ASTERISK) return offset
  offset += 2
  while (peek(input, offset) !== -1) {
    if (peek(input, offset) === ASTERISK && peek(input, offset + 1) === SLASH) return offset + 2
    offset++
  }
  return offset
}

function skipTrivia(input: InputStream, offset: number): number {
  while (true) {
    const char = peek(input, offset)
    if (isSpace(char)) {
      offset++
      continue
    }
    const end = commentEnd(input, offset)
    if (end === offset) return offset
    offset = end
  }
}

function quotedEnd(input: InputStream, offset: number): number {
  const quote = peek(input, offset)
  offset++
  while (peek(input, offset) !== -1) {
    const char = peek(input, offset)
    if (char === quote) return offset + 1
    offset += char === BACKSLASH && peek(input, offset + 1) !== -1 ? 2 : 1
  }
  return offset
}

function closingOffset(input: InputStream, offset: number): number {
  const limit = offset + PAREN_SCAN_CHARS
  let depth = 0
  let braces = 0
  while (offset < limit) {
    offset = skipTrivia(input, offset)
    const char = peek(input, offset)
    if (char === -1 || (char === SEMICOLON && braces === 0)) return -1
    if (char === SINGLE_QUOTE || char === DOUBLE_QUOTE) {
      offset = quotedEnd(input, offset)
      continue
    }
    if (char === BRACE_OPEN) braces++
    else if (char === BRACE_CLOSE) braces--
    if (char === PAREN_OPEN || char === BRACKET_OPEN || char === BRACE_OPEN) depth++
    else if (char === PAREN_CLOSE || char === BRACKET_CLOSE || char === BRACE_CLOSE) {
      depth--
      if (depth === 0) return offset + 1
    }
    offset++
  }
  return -1
}

function isArrow(input: InputStream, offset: number): boolean {
  return (
    peek(input, offset) === EQUALS &&
    peek(input, offset + 1) === EQUALS &&
    peek(input, offset + 2) === GREATER_THAN
  )
}

function isAssignment(input: InputStream, offset: number): boolean {
  const second = peek(input, offset + 1)
  return peek(input, offset) === EQUALS && second !== EQUALS && second !== GREATER_THAN
}

function hasParameter(input: InputStream, offset: number, end: number): boolean {
  while (offset < end) {
    offset = skipTrivia(input, offset)
    const char = peek(input, offset)
    if (char === DOLLAR) return true
    if (char === SINGLE_QUOTE || char === DOUBLE_QUOTE) {
      offset = quotedEnd(input, offset)
    } else if (isNameStart(char)) {
      const start = offset
      offset = nameEnd(input, start)
      if (readText(input, start, offset) !== 'function') continue
      while (offset < end && peek(input, offset) !== PAREN_OPEN) offset++
      offset = closingOffset(input, offset)
      if (offset < 0) return true
    } else {
      offset++
    }
  }
  return false
}

function hasTypeBeforeArrow(input: InputStream, offset: number): boolean {
  const limit = offset + TYPE_SCAN_CHARS
  let angles = 0
  let word = ''
  while (offset < limit) {
    offset = skipTrivia(input, offset)
    const char = peek(input, offset)
    if (isArrow(input, offset)) return angles === 0
    if (isNameStart(char)) {
      const end = nameEnd(input, offset)
      word = readText(input, offset, end)
      offset = end
      continue
    }
    if (char === PAREN_OPEN) {
      if (word !== '' && word !== 'shape' && word !== 'readonly') return false
      const end = closingOffset(input, offset)
      if (end < 0 || (word !== 'shape' && hasParameter(input, offset + 1, end))) return false
      offset = end
      word = ''
      continue
    }
    word = ''
    if (char === LESS_THAN) angles++
    else if (char === GREATER_THAN) angles--
    else if (char === COMMA) {
      if (angles === 0) return false
    } else if (
      char !== BACKSLASH &&
      char !== QUESTION &&
      char !== TILDE &&
      char !== COLON &&
      char !== DOT
    ) {
      return false
    }
    if (angles < 0) return false
    offset++
  }
  return false
}

function canStartParameters(input: InputStream): boolean {
  const start = skipTrivia(input, 1)
  const char = peek(input, start)
  if (char === DOLLAR) {
    const after = skipTrivia(input, nameEnd(input, start + 1))
    const next = peek(input, after)
    return next === PAREN_CLOSE || next === COMMA || isAssignment(input, after)
  }
  if (isNameStart(char)) {
    const end = nameEnd(input, start)
    const next = peek(input, skipTrivia(input, end))
    return (
      next === DOLLAR ||
      next === LESS_THAN ||
      next === BACKSLASH ||
      next === COLON ||
      next === DOT ||
      next === QUESTION ||
      next === TILDE ||
      isNameStart(next) ||
      (next === PAREN_OPEN &&
        /^(?:shape|inout|readonly|optional|named)$/.test(readText(input, start, end)))
    )
  }
  return (
    char === PAREN_CLOSE ||
    char === PAREN_OPEN ||
    char === LESS_THAN ||
    char === QUESTION ||
    char === TILDE ||
    char === COLON ||
    char === BACKSLASH ||
    char === DOT
  )
}

function isLambda(input: InputStream): boolean {
  if (!canStartParameters(input)) return false
  const close = closingOffset(input, 0)
  if (close < 0) return false
  let offset = skipTrivia(input, close)
  if (peek(input, offset) === BRACKET_OPEN) {
    const end = closingOffset(input, offset)
    if (end < 0) return false
    offset = skipTrivia(input, end)
  }
  if (isArrow(input, offset)) return true
  return peek(input, offset) === COLON && hasTypeBeforeArrow(input, offset + 1)
}

function isCast(input: InputStream): boolean {
  const start = skipTrivia(input, 1)
  const end = nameEnd(input, start)
  return (
    end > start &&
    peek(input, skipTrivia(input, end)) === PAREN_CLOSE &&
    castTypes.has(readText(input, start, end))
  )
}

function isTypeArguments(input: InputStream): boolean {
  let offset = 1
  let angles = 1
  let word = ''
  while (offset < TYPE_SCAN_CHARS) {
    offset = skipTrivia(input, offset)
    const char = peek(input, offset)
    if (isNameStart(char)) {
      const end = nameEnd(input, offset)
      const next = readText(input, offset, end)
      offset = end
      if (next === 'with' && word !== '') {
        offset = closingOffset(input, skipTrivia(input, end))
        if (offset < 0) return false
      } else if (word !== '' && word !== 'reify') {
        return false
      }
      word = next
      continue
    }
    if (char === PAREN_OPEN) {
      if (word !== '' && word !== 'shape' && word !== 'reify') return false
      offset = closingOffset(input, offset)
      if (offset < 0) return false
      word = ')'
      continue
    }
    word = ''
    if (char === LESS_THAN) angles++
    else if (char === GREATER_THAN) {
      angles--
      if (angles === 0) return true
    } else if (char === COLON) {
      if (peek(input, offset + 1) === COLON) offset++
      else if (!isNameStart(peek(input, offset + 1))) return false
    } else if (char !== COMMA && char !== BACKSLASH && char !== QUESTION && char !== TILDE) {
      return false
    }
    offset++
  }
  return false
}

class Frame {
  parent: Frame | null
  term: number
  label: string
  hash: number

  constructor(parent: Frame | null, term: number, label: string) {
    this.parent = parent
    this.term = term
    this.label = label
    let hash = ((parent ? parent.hash : 7) * 31 + term) % 1_000_000_007
    for (let i = 0; i < label.length; i++) {
      hash = (hash * 31 + label.charCodeAt(i)) % 1_000_000_007
    }
    this.hash = hash
  }
}

const openers = new Map<number, number>([
  [terms.parenOpen, PAREN_OPEN],
  [terms.castOpen, PAREN_OPEN],
  [terms.lambdaOpen, PAREN_OPEN],
  [terms.usingOpen, PAREN_OPEN],
  [terms.braceOpen, BRACE_OPEN],
  [terms.collectionOpen, BRACE_OPEN],
  [terms.interpolationOpen, BRACE_OPEN],
  [terms.interpolationDollarOpen, DOLLAR],
  [terms.spliceOpen, DOLLAR],
  [terms.bracketOpen, BRACKET_OPEN],
  [terms.singleQuoteOpen, SINGLE_QUOTE],
  [terms.doubleQuoteOpen, DOUBLE_QUOTE],
  [terms.HeredocStart, LESS_THAN],
  [terms.nowdocStart, LESS_THAN],
  [terms.typeArgsOpen, LESS_THAN],
  [terms.attributeOpen, LESS_THAN],
  [terms.fileAttributeOpen, LESS_THAN],
  [terms.xhpOpen, LESS_THAN],
  [terms.treeOpen, BACKTICK],
])

const closers = new Map<number, number>([
  [terms.parenClose, PAREN_CLOSE],
  [terms.braceClose, BRACE_CLOSE],
  [terms.bracketClose, BRACKET_CLOSE],
  [terms.singleQuoteClose, SINGLE_QUOTE],
  [terms.doubleQuoteClose, DOUBLE_QUOTE],
  [terms.typeArgsClose, GREATER_THAN],
  [terms.attributeClose, GREATER_THAN],
  [terms.xhpSelfClose, SLASH],
  [terms.xhpCloseEnd, GREATER_THAN],
  [terms.treeClose, BACKTICK],
])

const pairs = new Map<number, number>([
  [terms.parenOpen, terms.parenClose],
  [terms.castOpen, terms.parenClose],
  [terms.lambdaOpen, terms.parenClose],
  [terms.usingOpen, terms.parenClose],
  [terms.braceOpen, terms.braceClose],
  [terms.collectionOpen, terms.braceClose],
  [terms.interpolationOpen, terms.braceClose],
  [terms.interpolationDollarOpen, terms.braceClose],
  [terms.spliceOpen, terms.braceClose],
  [terms.bracketOpen, terms.bracketClose],
  [terms.singleQuoteOpen, terms.singleQuoteClose],
  [terms.doubleQuoteOpen, terms.doubleQuoteClose],
  [terms.HeredocStart, terms.HeredocEnd],
  [terms.nowdocStart, terms.HeredocEnd],
  [terms.typeArgsOpen, terms.typeArgsClose],
  [terms.attributeOpen, terms.attributeClose],
  [terms.fileAttributeOpen, terms.attributeClose],
  [terms.xhpOpen, terms.xhpCloseEnd],
  [terms.treeOpen, terms.treeClose],
])

function closeFrame(context: Frame | null, term: number): Frame | null {
  const close = term === terms.xhpSelfClose ? terms.xhpCloseEnd : term
  let frame = context
  while (frame && pairs.get(frame.term) !== close) frame = frame.parent
  return frame ? frame.parent : context
}

const statements = new Set<number>([
  terms.ClassConstantDeclaration,
  terms.ConstantDeclaration,
  terms.EchoStatement,
  terms.ExpressionStatement,
  terms.PropertyDeclaration,
  terms.ReturnStatement,
  terms.ThrowStatement,
  terms.TypeAliasDeclaration,
])

function endStatement(context: Frame | null): Frame | null {
  let brace = context
  while (brace && pairs.get(brace.term) !== terms.braceClose) brace = brace.parent
  if (brace === context || (context?.term === UNCLOSED && context.parent === brace)) return context
  return new Frame(brace, UNCLOSED, '')
}

function heredocLabel(context: Frame | null): string {
  while (context && context.label === '') context = context.parent
  return context ? context.label : ''
}

function labelRange(input: InputStream): [number, number, number] {
  let start = 3
  while (peek(input, start) === SPACE || peek(input, start) === TAB) start++
  const quote = peek(input, start)
  if (quote !== SINGLE_QUOTE && quote !== DOUBLE_QUOTE) {
    const end = isNameStart(quote) ? nameEnd(input, start) : start
    return [start, end, end]
  }
  const end = isNameStart(peek(input, start + 1)) ? nameEnd(input, start + 1) : start + 1
  return [start + 1, end, peek(input, end) === quote ? end + 1 : -1]
}

export const delimiters: ContextTracker<Frame | null> = new ContextTracker<Frame | null>({
  start: null,
  shift(context, term, _stack, input) {
    if (openers.get(term) === input.next) {
      if (term !== terms.HeredocStart && term !== terms.nowdocStart) {
        return new Frame(context, term, '')
      }
      const [start, end] = labelRange(input)
      return new Frame(context, term, readText(input, start, end))
    }
    if (closers.get(term) === input.next || (term === terms.HeredocEnd && input.next !== -1)) {
      return closeFrame(context, term)
    }
    return context
  },
  reduce: (context, term) => (statements.has(term) ? endStatement(context) : context),
  hash: (context) => (context ? context.hash : 0) * 0x10000,
})

function escapeLength(input: InputStream, offset: number): number {
  const char = peek(input, offset + 1)
  if (char >= ZERO && char <= SEVEN) {
    let length = 2
    while (
      length < 4 &&
      peek(input, offset + length) >= ZERO &&
      peek(input, offset + length) <= SEVEN
    )
      length++
    return length
  }
  if (char === LOWER_X) {
    let length = 2
    while (length < 4 && isHexDigit(peek(input, offset + length))) length++
    return length > 2 ? length : 0
  }
  if (char === LOWER_U) {
    if (peek(input, offset + 2) !== BRACE_OPEN) return 0
    let length = 3
    while (isHexDigit(peek(input, offset + length))) length++
    return peek(input, offset + length) === BRACE_CLOSE ? length + 1 : 0
  }
  return char === BACKSLASH ||
    char === DOUBLE_QUOTE ||
    char === DOLLAR ||
    char === BACKTICK ||
    char === LOWER_E ||
    char === LOWER_F ||
    char === LOWER_N ||
    char === LOWER_R ||
    char === LOWER_T ||
    char === LOWER_V
    ? 2
    : 0
}

function indexLength(input: InputStream, offset: number): number {
  if (peek(input, offset) !== BRACKET_OPEN) return 0
  let start = offset + 1
  if (peek(input, start) === DOLLAR) start++
  else if (isDigit(peek(input, start))) start--
  const first = peek(input, start)
  if (start >= offset + 1 && !isNameStart(first)) return 0
  const end = nameEnd(input, offset + 2)
  return peek(input, end) === BRACKET_CLOSE ? end - offset : 0
}

function isHeredocEnd(input: InputStream, label: string): boolean {
  if (label === '' || !isNewline(peek(input, -1))) return false
  for (let i = 0; i < label.length; i++) {
    if (peek(input, i) !== label.charCodeAt(i)) return false
  }
  let after = label.length
  if (peek(input, after) === SEMICOLON) after++
  const next = peek(input, after)
  return next === -1 || isNewline(next)
}

function singleQuoted(input: InputStream): void {
  let length = 0
  while (true) {
    const char = peek(input, length)
    if (char === -1 || char === SINGLE_QUOTE) break
    if (char === BACKSLASH) {
      const next = peek(input, length + 1)
      if (next === SINGLE_QUOTE || next === BACKSLASH) break
    }
    length++
    if (char === NEWLINE) break
  }
  if (length > 0) input.acceptToken(terms.singleQuoteContent, length)
  else if (input.next === SINGLE_QUOTE) input.acceptToken(terms.singleQuoteClose, 1)
  else if (input.next === BACKSLASH) input.acceptToken(terms.Escape, 2)
}

function interpolatedVariable(input: InputStream): void {
  const length = nameEnd(input, 1)
  const isThis = readText(input, 0, length) === '$this'
  input.acceptToken(isThis ? terms.stringThis : terms.stringVariable, length)
}

function isExpressionDollar(input: InputStream, offset: number): boolean {
  const next = peek(input, offset + 1)
  return next === DOLLAR || next === BRACE_OPEN || isNameStart(next)
}

function interpolatedText(input: InputStream, content: number, quote: number): void {
  let length = 0
  while (true) {
    const char = peek(input, length)
    const next = peek(input, length + 1)
    if (char === -1 || char === quote) break
    if (char === BACKSLASH) {
      const escape = escapeLength(input, length)
      if (escape > 0) {
        if (length === 0) {
          input.acceptToken(terms.Escape, escape)
          return
        }
        break
      }
      length += next === BRACE_OPEN ? 2 : 1
      continue
    }
    if (char === BRACE_OPEN && next === DOLLAR && isExpressionDollar(input, length + 1)) {
      if (length === 0) {
        input.acceptToken(terms.interpolationOpen, 1)
        return
      }
      break
    }
    if (char === DOLLAR && (next === BRACE_OPEN || isNameStart(next))) {
      if (length === 0) {
        if (next === BRACE_OPEN) input.acceptToken(terms.interpolationDollarOpen, 2)
        else interpolatedVariable(input)
        return
      }
      break
    }
    length++
    if (char === NEWLINE) break
  }
  if (length > 0) input.acceptToken(content, length)
}

function variableSuffix(input: InputStream, stack: Stack): boolean {
  const next = input.next
  if (stack.canShift(terms.stringIndexClose)) {
    if (next === BRACKET_CLOSE) input.acceptToken(terms.stringIndexClose, 1)
    return true
  }
  if (stack.canShift(terms.stringIndexName)) {
    if (next === DOLLAR) interpolatedVariable(input)
    else if (isDigit(next)) input.acceptToken(terms.stringIndexNumber, nameEnd(input, 0))
    else if (isNameStart(next)) input.acceptToken(terms.stringIndexName, nameEnd(input, 0))
    return true
  }
  if (stack.canShift(terms.stringProperty)) {
    if (isNameStart(next)) input.acceptToken(terms.stringProperty, nameEnd(input, 0))
    return true
  }
  if (stack.canShift(terms.stringArrow)) {
    if (next === MINUS && peek(input, 1) === GREATER_THAN && isNameStart(peek(input, 2))) {
      input.acceptToken(terms.stringArrow, 2)
      return true
    }
    if (indexLength(input, 0) > 0) {
      input.acceptToken(terms.stringIndexOpen, 1)
      return true
    }
  }
  return false
}

export const strings: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (variableSuffix(input, stack)) return
  if (stack.canShift(terms.singleQuoteContent)) {
    singleQuoted(input)
  } else if (stack.canShift(terms.doubleQuoteContent)) {
    if (input.next === DOUBLE_QUOTE) input.acceptToken(terms.doubleQuoteClose, 1)
    else interpolatedText(input, terms.doubleQuoteContent, DOUBLE_QUOTE)
  } else if (stack.canShift(terms.HeredocEnd)) {
    const label = heredocLabel(stack.context as Frame | null)
    if (isHeredocEnd(input, label)) {
      input.acceptToken(terms.HeredocEnd, label.length)
    } else if (stack.canShift(terms.heredocContent)) {
      interpolatedText(input, terms.heredocContent, NO_QUOTE)
    } else {
      let length = 0
      while (peek(input, length) !== -1) {
        length++
        if (peek(input, length - 1) === NEWLINE) break
      }
      if (length > 0) input.acceptToken(terms.nowdocContent, length)
    }
  }
}, contextual)

function xhpText(input: InputStream): void {
  let length = 0
  while (true) {
    const char = peek(input, length)
    if (char === -1 || char === LESS_THAN || char === BRACE_OPEN) break
    length++
  }
  if (length > 0) {
    input.acceptToken(terms.XHPText, length)
    return
  }
  if (
    input.next !== LESS_THAN ||
    peek(input, 1) !== EXCLAMATION ||
    peek(input, 2) !== MINUS ||
    peek(input, 3) !== MINUS
  ) {
    return
  }
  length = 4
  while (peek(input, length) !== -1) {
    if (
      peek(input, length) === MINUS &&
      peek(input, length + 1) === MINUS &&
      peek(input, length + 2) === GREATER_THAN
    ) {
      length += 3
      break
    }
    length++
  }
  input.acceptToken(terms.XHPComment, length)
}

const xhpNameTerms = [
  terms.XHPTagName,
  terms.XHPAttributeName,
  terms.xhpType,
  terms.xhpName,
  terms.xhpChild,
  terms.xhpClassName,
  terms.xhpClassDefinition,
]

const xhpWordTerms = [
  terms.XHPTagName,
  terms.XHPAttributeName,
  terms.xhpTypeDefinition,
  terms.xhpChild,
]

export const xhp: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (stack.canShift(terms.XHPText)) {
    xhpText(input)
    return
  }
  const next = input.next
  if (next === DOUBLE_QUOTE && stack.canShift(terms.xhpString)) {
    let length = 1
    while (peek(input, length) !== -1 && peek(input, length) !== DOUBLE_QUOTE) length++
    if (peek(input, length) === DOUBLE_QUOTE) input.acceptToken(terms.xhpString, length + 1)
  } else if (next === PERCENT) {
    if (isNameStart(peek(input, 1)) && stack.canShift(terms.XHPCategoryName))
      input.acceptToken(terms.XHPCategoryName, xhpNameEnd(input, 1))
  } else if (next === COLON) {
    if (!isNameStart(peek(input, 1))) return
    const term = xhpNameTerms.find((name) => stack.canShift(name))
    if (term !== undefined) input.acceptToken(term, xhpNameEnd(input, 1))
  } else if (isNameStart(next)) {
    const end = nameEnd(input, 0)
    if (end === 5 && readText(input, 0, end) === 'empty' && stack.canShift(terms.emptyKeyword))
      return
    for (const term of xhpWordTerms) {
      if (!stack.canShift(term)) continue
      input.acceptToken(term, xhpNameEnd(input, 0))
      return
    }
  }
}, contextual)

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  if (input.next !== SLASH) return
  const length = commentEnd(input, 0)
  if (length > 0)
    input.acceptToken(peek(input, 1) === SLASH ? terms.LineComment : terms.BlockComment, length)
})

function isContextualKeyword(input: InputStream, word: string, after: number): boolean {
  const next = peek(input, after)
  if (declarationWords.has(word)) {
    return isNameStart(next) || next === BACKSLASH || (word === 'enum' && next === BRACE_OPEN)
  }
  if (collectionWords.has(word)) return next === BRACKET_OPEN || next === LESS_THAN
  if (word === 'match') return next === PAREN_OPEN
  if (word === 'fallthrough') return next === SEMICOLON
  if (word === 'reify') return next !== COMMA && next !== GREATER_THAN
  return true
}

function reservedTerm(
  input: InputStream,
  stack: Stack,
  word: string,
  after: number,
  term: number,
): number {
  if (word === 'as') return stack.canShift(terms.foreachAs) ? terms.foreachAs : term
  const next = peek(input, after)
  if (word === 'function') {
    return (next === PAREN_OPEN || next === LESS_THAN) && stack.canShift(terms.anonymousFunction)
      ? terms.anonymousFunction
      : term
  }
  if (word !== 'async') return term
  if (next === PAREN_OPEN || next === BRACE_OPEN || next === DOLLAR) return term
  if (!isNameStart(next) && stack.canShift(terms.identifier)) return terms.identifier
  const end = nameEnd(input, after)
  if (readText(input, after, end) !== 'function') return terms.asyncModifier
  const following = peek(input, skipTrivia(input, end))
  return following === PAREN_OPEN || following === LESS_THAN ? term : terms.asyncModifier
}

function wordTerm(input: InputStream, stack: Stack, length: number): number {
  if (peek(input, length) === BACKSLASH && stack.canShift(terms.NamespaceName)) {
    return terms.NamespaceName
  }
  const word = readText(input, 0, length)
  const after = skipTrivia(input, length)
  const reserved = reservedWords.get(word)
  const isName = stack.canShift(terms.keywordName)
  if (reserved !== undefined) {
    if (isName && isAssignment(input, after)) return terms.keywordName
    const term = reservedTerm(input, stack, word, after, reserved)
    return isName && !stack.canShift(term) ? terms.keywordName : term
  }
  const quote = peek(input, length)
  if ((quote === SINGLE_QUOTE || quote === DOUBLE_QUOTE) && stack.canShift(terms.stringPrefix)) {
    return terms.stringPrefix
  }
  const isIdentifier = stack.canShift(terms.identifier)
  const keyword = contextualWords.get(word)
  if (isName && isAssignment(input, after)) return terms.identifier
  if (
    keyword !== undefined &&
    stack.canShift(keyword) &&
    (!isIdentifier || isContextualKeyword(input, word, after))
  ) {
    return keyword
  }
  if (predefinedTypes.has(word) && stack.canShift(terms.PredefinedType)) {
    return terms.PredefinedType
  }
  if (/^(?:true|false)$/i.test(word) && stack.canShift(terms.Boolean)) return terms.Boolean
  if (/^null$/i.test(word) && stack.canShift(terms.nullKeyword)) return terms.nullKeyword
  return terms.identifier
}

export const words: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  if (!isNameStart(input.next)) return
  const length = nameEnd(input, 0)
  input.acceptToken(wordTerm(input, stack, length), length)
}, contextual)

function parenTerm(input: InputStream, stack: Stack): number {
  if (stack.canShift(terms.usingOpen)) {
    const close = closingOffset(input, 0)
    if (close < 0 || peek(input, skipTrivia(input, close)) !== SEMICOLON) return terms.usingOpen
  }
  if (stack.canShift(terms.castOpen) && isCast(input)) return terms.castOpen
  if (stack.canShift(terms.lambdaOpen) && (!stack.canShift(terms.parenOpen) || isLambda(input))) {
    return terms.lambdaOpen
  }
  return terms.parenOpen
}

function isFileAttribute(input: InputStream): boolean {
  const start = skipTrivia(input, 2)
  const end = nameEnd(input, start)
  if (end - start !== 4 || readText(input, start, end) !== 'file') return false
  const after = skipTrivia(input, end)
  return peek(input, after) === COLON && peek(input, after + 1) !== COLON
}

function isOpenTag(input: InputStream, stack: Stack): boolean {
  const end = nameEnd(input, 2)
  return end > 2 && (stack.canShift(terms.OpenTag) || readText(input, 2, end) === 'hh')
}

function lessThan(input: InputStream, stack: Stack): void {
  const second = peek(input, 1)
  if (second === LESS_THAN) {
    const isTriple = peek(input, 2) === LESS_THAN
    if (isTriple && stack.canShift(terms.typeArgsOpen)) {
      input.acceptToken(terms.typeArgsOpen, 1)
    } else if (isTriple && stack.canShift(terms.HeredocStart)) {
      const [start, end, after] = labelRange(input)
      if (end === start || after < 0) return
      const isNowdoc = peek(input, start - 1) === SINGLE_QUOTE
      input.acceptToken(isNowdoc ? terms.nowdocStart : terms.HeredocStart, after)
    } else if (isFileAttribute(input)) {
      input.acceptToken(terms.fileAttributeOpen, 2)
    } else if (stack.canShift(terms.attributeOpen)) {
      input.acceptToken(terms.attributeOpen, 2)
    } else if (peek(input, 2) === EQUALS) {
      input.acceptToken(terms.shiftLeftAssign, 3)
    } else {
      input.acceptToken(terms.shiftLeft, 2)
    }
  } else if (second === EQUALS) {
    if (peek(input, 2) === GREATER_THAN) input.acceptToken(terms.spaceship, 3)
    else input.acceptToken(terms.lessEqual, 2)
  } else if (second === SLASH && stack.canShift(terms.xhpCloseOpen)) {
    input.acceptToken(terms.xhpCloseOpen, 2)
  } else if (second === QUESTION && isOpenTag(input, stack)) {
    input.acceptToken(terms.OpenTag, nameEnd(input, 2))
  } else if (stack.canShift(terms.xhpOpen)) {
    input.acceptToken(terms.xhpOpen, 1)
  } else if (
    stack.canShift(terms.typeArgsOpen) &&
    (!stack.canShift(terms.lessThan) || isTypeArguments(input))
  ) {
    input.acceptToken(terms.typeArgsOpen, 1)
  } else {
    input.acceptToken(terms.lessThan, 1)
  }
}

function greaterThan(input: InputStream, stack: Stack): void {
  for (const term of [terms.typeArgsClose, terms.xhpTagEnd, terms.xhpCloseEnd]) {
    if (!stack.canShift(term)) continue
    input.acceptToken(term, 1)
    return
  }
  const second = peek(input, 1)
  if (second === EQUALS) {
    input.acceptToken(terms.greaterEqual, 2)
  } else if (second !== GREATER_THAN) {
    input.acceptToken(terms.greaterThan, 1)
  } else if (stack.canShift(terms.attributeClose)) {
    input.acceptToken(terms.attributeClose, 2)
  } else if (peek(input, 2) === EQUALS) {
    input.acceptToken(terms.shiftRightAssign, 3)
  } else {
    input.acceptToken(terms.shiftRight, 2)
  }
}

function questionMark(input: InputStream, stack: Stack): void {
  const second = peek(input, 1)
  if (second === QUESTION || (second === MINUS && peek(input, 2) === GREATER_THAN)) return
  if (second === COLON && stack.canShift(terms.elvis)) {
    input.acceptToken(terms.elvis, 2)
  } else if (
    second === LOWER_A &&
    peek(input, 2) === LOWER_S &&
    !isNameChar(peek(input, 3)) &&
    stack.canShift(terms.nullableAs)
  ) {
    input.acceptToken(terms.nullableAs, 3)
  } else {
    input.acceptToken(terms.question, 1)
  }
}

export const punctuation: ExternalTokenizer = new ExternalTokenizer((input, stack) => {
  switch (input.next) {
    case PAREN_OPEN:
      input.acceptToken(parenTerm(input, stack), 1)
      break
    case LESS_THAN:
      lessThan(input, stack)
      break
    case GREATER_THAN:
      greaterThan(input, stack)
      break
    case QUESTION:
      questionMark(input, stack)
      break
    case SLASH:
      if (peek(input, 1) === GREATER_THAN && stack.canShift(terms.xhpSelfClose))
        input.acceptToken(terms.xhpSelfClose, 2)
      break
    case DOLLAR:
      if (peek(input, 1) === DOLLAR && !isExpressionDollar(input, 1))
        input.acceptToken(terms.PipeVariable, 2)
      break
    case BRACE_OPEN:
      if (stack.canShift(terms.collectionOpen)) input.acceptToken(terms.collectionOpen, 1)
      break
    case BACKTICK:
      input.acceptToken(stack.canShift(terms.treeClose) ? terms.treeClose : terms.treeOpen, 1)
  }
}, contextual)
