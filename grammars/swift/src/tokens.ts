import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  ASTERISK,
  AT,
  BACKSLASH,
  BACKTICK,
  BANG,
  BOM,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARET,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  DASH,
  DIGIT_0,
  DIGIT_9,
  DOLLAR,
  DOT,
  EQUALS,
  FORM_FEED,
  GREATER_THAN,
  HASH,
  LESS_THAN,
  LOWER_A,
  LOWER_U,
  LOWER_Z,
  NEWLINE,
  NON_ASCII,
  OPERATOR_RANGES,
  PAREN_CLOSE,
  PAREN_OPEN,
  PERCENT,
  PIPE,
  PLUS,
  QUESTION,
  QUOTE,
  SEMICOLON,
  SLASH,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
} from './unicode.ts'

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isIdentifierStart(c: number): boolean {
  return (
    (c >= LOWER_A && c <= LOWER_Z) ||
    (c >= UPPER_A && c <= UPPER_Z) ||
    c === UNDERSCORE ||
    c === DOLLAR ||
    (c >= NON_ASCII && c !== BOM && !isUnicodeOperator(c))
  )
}

function isDigit(c: number): boolean {
  return c >= DIGIT_0 && c <= DIGIT_9
}

function isIdentifierChar(c: number): boolean {
  return isIdentifierStart(c) || isDigit(c)
}

function isLineBreak(c: number): boolean {
  return c === NEWLINE || c === CARRIAGE_RETURN
}

function isSpace(c: number): boolean {
  return c === SPACE || c === TAB || c === FORM_FEED || c === BOM
}

function isUnicodeOperator(c: number): boolean {
  return OPERATOR_RANGES.some(([from, to]) => c >= from && c <= to)
}

function isOperatorChar(c: number): boolean {
  if (c >= NON_ASCII) return isUnicodeOperator(c)
  switch (c) {
    case SLASH:
    case EQUALS:
    case DASH:
    case PLUS:
    case BANG:
    case ASTERISK:
    case PERCENT:
    case LESS_THAN:
    case GREATER_THAN:
    case AMPERSAND:
    case PIPE:
    case CARET:
    case TILDE:
    case QUESTION:
      return true
    default:
      return false
  }
}

function readWord(input: InputStream, offset: number): string {
  let word = ''
  for (let c = peek(input, offset); isIdentifierChar(c); c = peek(input, offset)) {
    word += String.fromCodePoint(c)
    offset += c > 0xffff ? 2 : 1
  }
  return word
}

function skipSpaces(input: InputStream, offset: number): number {
  while (isSpace(peek(input, offset))) offset++
  return offset
}

function skipBlockComment(input: InputStream, offset: number): number {
  let depth = 0
  while (true) {
    const c = peek(input, offset)
    if (c < 0) return offset
    if (c === SLASH && peek(input, offset + 1) === ASTERISK) {
      depth++
      offset += 2
    } else if (c === ASTERISK && peek(input, offset + 1) === SLASH) {
      depth--
      offset += 2
      if (depth === 0) return offset
    } else {
      offset++
    }
  }
}

function skipToLineEnd(input: InputStream, offset: number): number {
  while (peek(input, offset) >= 0 && !isLineBreak(peek(input, offset))) offset++
  return offset
}

const directives = new Set(['if', 'elseif', 'else', 'endif', 'sourceLocation'])

function atLineStart(input: InputStream, offset: number): boolean {
  let before = offset - 1
  while (isSpace(peek(input, before))) before--
  const c = peek(input, before)
  return c < 0 || isLineBreak(c)
}

function directiveEnd(input: InputStream, offset: number): number {
  if (peek(input, offset) !== HASH || !atLineStart(input, offset)) return -1
  const word = readWord(input, offset + 1)
  if (!directives.has(word)) return -1
  return skipToLineEnd(input, offset + 1 + word.length)
}

export const comments: ExternalTokenizer = new ExternalTokenizer((input) => {
  const c = peek(input, 0)
  if (c === SLASH && peek(input, 1) === ASTERISK) {
    input.acceptToken(terms.BlockComment, skipBlockComment(input, 0))
    return
  }
  const end = directiveEnd(input, 0)
  if (end > 0) input.acceptToken(terms.CompilerDirective, end)
})

function skipTrivia(input: InputStream, offset: number): number {
  while (true) {
    const c = peek(input, offset)
    if (isSpace(c) || isLineBreak(c)) {
      offset++
    } else if (c === SLASH && peek(input, offset + 1) === SLASH) {
      offset = skipToLineEnd(input, offset)
    } else if (c === SLASH && peek(input, offset + 1) === ASTERISK) {
      offset = skipBlockComment(input, offset)
    } else if (c === HASH && directiveEnd(input, offset) > 0) {
      offset = directiveEnd(input, offset)
    } else {
      return offset
    }
  }
}

function operatorRunEnd(input: InputStream, offset: number): number {
  const dot = peek(input, offset) === DOT
  let end = offset
  while (true) {
    const c = peek(input, end)
    if (c === SLASH && (peek(input, end + 1) === SLASH || peek(input, end + 1) === ASTERISK)) break
    if (isOperatorChar(c) || (dot && c === DOT)) end++
    else break
  }
  return end
}

const prefixOperators = new Set(['-', '+', '!', '~', '&', '...', '..<'])

const continuationWords = new Set([
  'else',
  'catch',
  'where',
  'throws',
  'rethrows',
  'as',
  'is',
  'in',
])

function continuesLine(input: InputStream, offset: number): boolean {
  const c = peek(input, offset)
  switch (c) {
    case BRACE_OPEN:
    case BRACE_CLOSE:
    case PAREN_CLOSE:
    case BRACKET_CLOSE:
    case COMMA:
    case COLON:
      return true
    case DOT:
      if (peek(input, offset + 1) !== DOT && !isOperatorChar(peek(input, offset + 1))) return true
  }
  if (isOperatorChar(c) || c === DOT) {
    const end = operatorRunEnd(input, offset)
    const text = readText(input, offset, end)
    const next = peek(input, end)
    const rightBound = next >= 0 && !isSpace(next) && !isLineBreak(next)
    return !rightBound || !prefixOperators.has(text)
  }
  const word = readWord(input, offset)
  if (!word) return false
  if (continuationWords.has(word)) return !isIdentifierChar(peek(input, offset + word.length))
  if (word === 'async') {
    const next = skipSpaces(input, offset + word.length)
    const following = readWord(input, next)
    return (
      following === 'throws' ||
      following === 'rethrows' ||
      isLineBreak(peek(input, next)) ||
      peek(input, next) === BRACE_OPEN ||
      peek(input, next) === DASH
    )
  }
  const after = offset + word.length
  if (peek(input, after) === COLON && word !== 'default' && word !== 'case') {
    return peek(input, skipSpaces(input, after + 1)) === BRACE_OPEN
  }
  return false
}

export const newlines: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = peek(input, 0)
    if (!isLineBreak(c)) return
    const length = c === CARRIAGE_RETURN && peek(input, 1) === NEWLINE ? 2 : 1
    const offset = skipTrivia(input, 0)
    if (peek(input, offset) < 0) return
    if (!stack.canShift(terms.semi) || continuesLine(input, offset)) return
    input.acceptToken(terms.semi, length)
  },
  { contextual: true },
)

function readText(input: InputStream, from: number, to: number): string {
  let text = ''
  for (let i = from; i < to; i++) text += String.fromCharCode(peek(input, i))
  return text
}

function escapeLength(input: InputStream, offset: number): number {
  const c = peek(input, offset)
  if (c < 0 || isLineBreak(c)) return 0
  if (c === LOWER_U && peek(input, offset + 1) === BRACE_OPEN) {
    let end = offset + 2
    while (/[0-9a-f]/i.test(String.fromCharCode(peek(input, end)))) end++
    return peek(input, end) === BRACE_CLOSE ? end + 1 - offset : end - offset
  }
  return 1
}

function quoteRun(input: InputStream, offset: number): number {
  let count = 0
  while (peek(input, offset + count) === QUOTE) count++
  return count
}

function hashRun(input: InputStream, offset: number): number {
  let count = 0
  while (peek(input, offset + count) === HASH) count++
  return count
}

function stringToken(input: InputStream, multi: boolean, raw: boolean): void {
  const quotes = multi ? 3 : 1
  const hashes = raw ? 1 : 0
  const run = quoteRun(input, 0)
  if (run >= quotes && hashRun(input, quotes) >= hashes) {
    if (!multi || run === 3 || raw) {
      const end = multi
        ? raw
          ? terms.rawMultiStringEnd
          : terms.multiStringEnd
        : raw
          ? terms.rawStringEnd
          : terms.stringEnd
      input.acceptToken(end, quotes + hashes)
      return
    }
  }
  if (peek(input, 0) === BACKSLASH && hashRun(input, 1) >= hashes) {
    const start = 1 + hashes
    if (peek(input, start) === PAREN_OPEN) {
      input.acceptToken(terms.interpolationStart, start + 1)
      return
    }
    input.acceptToken(terms.Escape, start + escapeLength(input, start))
    return
  }
  let length = 0
  while (true) {
    const c = peek(input, length)
    if (c < 0) break
    if (isLineBreak(c)) {
      if (!multi) break
      length += c === CARRIAGE_RETURN && peek(input, length + 1) === NEWLINE ? 2 : 1
      break
    }
    if (c === QUOTE && length > 0) {
      const q = quoteRun(input, length)
      if (q >= quotes && hashRun(input, length + q) >= hashes) break
    }
    if (c === BACKSLASH && length > 0 && hashRun(input, length + 1) >= hashes) break
    length++
  }
  if (length > 0) input.acceptToken(terms.stringContent, length)
}

export const stringTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    if (stack.canShift(terms.stringEnd)) stringToken(input, false, false)
    else if (stack.canShift(terms.multiStringEnd)) stringToken(input, true, false)
    else if (stack.canShift(terms.rawStringEnd)) stringToken(input, false, true)
    else if (stack.canShift(terms.rawMultiStringEnd)) stringToken(input, true, true)
  },
  { contextual: true },
)

function skipBalanced(input: InputStream, offset: number, open: number, close: number): number {
  let depth = 0
  while (true) {
    const c = peek(input, offset)
    if (c < 0) return -1
    offset++
    if (c === open) depth++
    else if (c === close && --depth === 0) return offset
    else if (c === QUOTE) {
      while (peek(input, offset) >= 0 && peek(input, offset) !== QUOTE) {
        if (isLineBreak(peek(input, offset))) return -1
        offset++
      }
      offset++
    }
  }
}

function skipLayout(input: InputStream, offset: number): number {
  while (true) {
    const c = peek(input, offset)
    if (isSpace(c) || isLineBreak(c)) offset++
    else if (c === SLASH && peek(input, offset + 1) === SLASH) offset = skipToLineEnd(input, offset)
    else if (c === SLASH && peek(input, offset + 1) === ASTERISK)
      offset = skipBlockComment(input, offset)
    else return offset
  }
}

function readBacktick(input: InputStream, offset: number): number {
  let end = offset + 1
  while (true) {
    const c = peek(input, end)
    if (c < 0 || isLineBreak(c)) return 0
    end++
    if (c === BACKTICK) return end - offset > 2 ? end - offset : 0
  }
}

const signatureEffects = new Set(['async', 'throws', 'rethrows'])

function closureSignatureFollows(input: InputStream): boolean {
  let offset = skipLayout(input, 1)
  let found = false
  while (peek(input, offset) === AT) {
    const word = readWord(input, offset + 1)
    if (!word) return false
    offset += 1 + word.length
    if (peek(input, offset) === PAREN_OPEN) {
      offset = skipBalanced(input, offset, PAREN_OPEN, PAREN_CLOSE)
      if (offset < 0) return false
    }
    offset = skipLayout(input, offset)
    found = true
  }
  if (peek(input, offset) === BRACKET_OPEN) {
    offset = skipBalanced(input, offset, BRACKET_OPEN, BRACKET_CLOSE)
    if (offset < 0) return false
    offset = skipLayout(input, offset)
    found = true
  }
  if (peek(input, offset) === PAREN_OPEN) {
    offset = skipBalanced(input, offset, PAREN_OPEN, PAREN_CLOSE)
    if (offset < 0) return false
    offset = skipLayout(input, offset)
    found = true
  } else {
    while (true) {
      const tick = peek(input, offset) === BACKTICK ? readBacktick(input, offset) : 0
      const word = tick > 0 ? 'x'.repeat(tick) : readWord(input, offset)
      if (!word || word === 'in' || signatureEffects.has(word) || isDigit(word.charCodeAt(0))) break
      offset = skipLayout(input, offset + word.length)
      found = true
      if (peek(input, offset) !== COMMA) break
      offset = skipLayout(input, offset + 1)
    }
  }
  while (true) {
    const word = readWord(input, offset)
    if (!signatureEffects.has(word)) break
    offset = skipLayout(input, offset + word.length)
    found = true
    if (peek(input, offset) === PAREN_OPEN) {
      offset = skipBalanced(input, offset, PAREN_OPEN, PAREN_CLOSE)
      if (offset < 0) return false
      offset = skipLayout(input, offset)
    }
  }
  if (peek(input, offset) === DASH && peek(input, offset + 1) === GREATER_THAN) {
    offset += 2
    found = true
    for (let steps = 0; steps < 500; steps++) {
      offset = skipLayout(input, offset)
      const c = peek(input, offset)
      if (c < 0 || c === BRACE_OPEN || c === BRACE_CLOSE || c === EQUALS) return false
      if (c === PAREN_OPEN || c === BRACKET_OPEN) {
        offset = skipBalanced(input, offset, c, c === PAREN_OPEN ? PAREN_CLOSE : BRACKET_CLOSE)
        if (offset < 0) return false
        continue
      }
      const word = readWord(input, offset)
      if (word === 'in') break
      offset += word ? word.length : 1
    }
  }
  if (!found || readWord(input, offset) !== 'in') return false
  return !isIdentifierChar(peek(input, offset + 2))
}

const observerWords = new Set(['willSet', 'didSet'])

function observerFollows(input: InputStream): boolean {
  const offset = skipLayout(input, 1)
  const word = readWord(input, offset)
  return observerWords.has(word)
}

const soupAttributes = new Set([
  'available',
  'backDeployed',
  'objc',
  '_spi',
  '_specialize',
  '_implements',
  '_effects',
  '_silgen_name',
  '_cdecl',
  'attached',
  'freestanding',
  '_originallyDefinedIn',
  '_semantics',
  'inline',
  '_documentation',
  '_dynamicReplacement',
  'differentiable',
  'derivative',
  'transpose',
  '_expose',
  '_extern',
  'convention',
  '_unavailableFromAsync',
  'storageRestrictions',
  'abi',
  'export',
  'c',
  'unknown',
  'unavailable',
  '_nonSendable',
  '_typeEraser',
  '_private',
  '_lifetime',
  'lifetime',
  '_alignment',
  'warn_unqualified_access',
  'execution',
  'isolated',
  'specialized',
  'section',
  'used',
])

function attributeName(input: InputStream): string {
  let offset = -1
  let name = ''
  for (let c = peek(input, offset); isIdentifierChar(c); c = peek(input, --offset)) {
    name = String.fromCharCode(c) + name
  }
  return peek(input, offset) === AT || peek(input, offset) === HASH ? name : ''
}

export const punctuation: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = peek(input, 0)
    if (c === PAREN_OPEN) {
      if (!isIdentifierChar(peek(input, -1))) return
      if (stack.canShift(terms.attrOpen) && soupAttributes.has(attributeName(input))) {
        input.acceptToken(terms.attrOpen, 1)
      } else if (stack.canShift(terms.callAttrOpen)) {
        input.acceptToken(terms.callAttrOpen, 1)
      }
      return
    }
    if (c !== BRACE_OPEN) return
    if (stack.canShift(terms.blockOpen)) {
      input.acceptToken(terms.blockOpen, 1)
    } else if (stack.canShift(terms.trailingOpen)) {
      if (observerFollows(input)) return
      input.acceptToken(
        closureSignatureFollows(input) ? terms.trailingOpenSig : terms.trailingOpen,
        1,
      )
    } else if (stack.canShift(terms.closureOpen)) {
      input.acceptToken(
        closureSignatureFollows(input) ? terms.closureOpenSig : terms.closureOpen,
        1,
      )
    }
  },
  { contextual: true },
)

const accessorWords = new Set([
  'get',
  'set',
  'willSet',
  'didSet',
  '_read',
  '_modify',
  'read',
  'modify',
  'borrow',
  'mutate',
  'unsafeAddress',
  'unsafeMutableAddress',
])

const declarationWords = new Set([
  'var',
  'let',
  'func',
  'class',
  'struct',
  'enum',
  'protocol',
  'extension',
  'actor',
  'init',
  'deinit',
  'subscript',
  'typealias',
  'associatedtype',
  'case',
  'operator',
  'macro',
  'import',
  ...accessorWords,
  'set',
  'willSet',
  'didSet',
])

const modifierWords = new Set([
  'public',
  'private',
  'fileprivate',
  'internal',
  'open',
  'package',
  'static',
  'class',
  'final',
  'override',
  'mutating',
  'nonmutating',
  'lazy',
  'weak',
  'unowned',
  'optional',
  'required',
  'convenience',
  'dynamic',
  'indirect',
  'prefix',
  'postfix',
  'infix',
  'nonisolated',
  'isolated',
  'distributed',
  'consuming',
  'borrowing',
  '__consuming',
  'async',
])

const modifierArguments = new Set(['set', 'safe', 'unsafe'])

const classMemberWords = new Set(['func', 'var', 'let', 'subscript', 'typealias'])

const captureModifiers = new Set(['weak', 'unowned'])

function modifierLength(input: InputStream, word: string): number {
  let end = word.length
  if (peek(input, end) === PAREN_OPEN) {
    const inner = readWord(input, end + 1)
    if (!modifierArguments.has(inner) || peek(input, end + 1 + inner.length) !== PAREN_CLOSE)
      return 0
    end += inner.length + 2
  }
  const after = skipLayout(input, end)
  const c = peek(input, after)
  const next = readWord(input, after)
  if (word === 'async') return next === 'let' || next === 'var' ? end : 0
  if (word === 'class') {
    return classMemberWords.has(next) || (next !== 'class' && modifierWords.has(next)) ? end : 0
  }
  if (c === AT) return end
  if (declarationWords.has(next) || (modifierWords.has(next) && next !== 'async')) return end
  if (captureModifiers.has(word) && (isIdentifierStart(c) || c === BACKTICK)) return end
  return 0
}

const prefixKeywords = new Set(['unsafe', 'consume', 'copy', 'yield', 'discard'])

const accessorFollowers = new Set([...accessorWords, 'async', 'throws', 'mutating', 'nonmutating'])

function isAccessor(input: InputStream, word: string): boolean {
  if (!accessorWords.has(word)) return false
  const offset = skipSpaces(input, word.length)
  const c = peek(input, offset)
  if (
    c < 0 ||
    isLineBreak(c) ||
    c === BRACE_OPEN ||
    c === BRACE_CLOSE ||
    c === PAREN_OPEN ||
    c === SEMICOLON ||
    (c === SLASH && peek(input, offset + 1) === SLASH)
  ) {
    return true
  }
  return accessorFollowers.has(readWord(input, offset))
}

const typeModifiers = new Set([
  'some',
  'any',
  'each',
  'borrowing',
  'consuming',
  'sending',
  'isolated',
  '__owned',
  '__shared',
])

const nonTypeWords = new Set(['as', 'is', 'in', 'where', 'else'])

const labeledWords = new Set(['for', 'while', 'repeat', 'do', 'if', 'switch'])

const closureSignatureWords = new Set(['in', 'async', 'throws', 'rethrows'])

function startsOperand(c: number): boolean {
  return (
    isIdentifierChar(c) ||
    c === BACKTICK ||
    c === PAREN_OPEN ||
    c === BRACKET_OPEN ||
    c === QUOTE ||
    c === BACKSLASH ||
    c === AMPERSAND ||
    c === HASH ||
    c === DOT
  )
}

function isLabel(input: InputStream, word: string): boolean {
  const after = word.length
  if (peek(input, after) === COLON) return peek(input, after + 1) !== COLON
  const offset = skipSpaces(input, after)
  if (offset === after) return false
  if (peek(input, offset) === COLON) return peek(input, offset + 1) !== COLON
  const second = readWord(input, offset)
  if (!second) return false
  const end = offset + second.length
  return peek(input, end) === COLON && peek(input, end + 1) !== COLON
}

export const words: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = peek(input, 0)
    if (c === BACKTICK) {
      const length = readBacktick(input, 0)
      if (length === 0) return
      if (stack.canShift(terms.memberWord)) input.acceptToken(terms.memberWord, length)
      else if (stack.canShift(terms.caseNameWord)) input.acceptToken(terms.caseNameWord, length)
      else if (stack.canShift(terms.attrWord)) input.acceptToken(terms.attrWord, length)
      else if (stack.canShift(terms.argLabel) && peek(input, length) === COLON) {
        input.acceptToken(terms.argLabel, length)
      } else if (stack.canShift(terms.paramWord)) input.acceptToken(terms.paramWord, length)
      else if (stack.canShift(terms.closureParamWord)) {
        input.acceptToken(terms.closureParamWord, length)
      }
      return
    }
    if (isDigit(c)) {
      if (!stack.canShift(terms.memberWord)) return
      let end = 0
      while (isDigit(peek(input, end))) end++
      input.acceptToken(terms.memberWord, end)
      return
    }
    if (!isIdentifierStart(c)) return
    const word = readWord(input, 0)
    const length = word.length
    if (stack.canShift(terms.memberWord)) {
      input.acceptToken(terms.memberWord, length)
      return
    }
    if (stack.canShift(terms.attrWord)) {
      input.acceptToken(terms.attrWord, length)
      return
    }
    if (stack.canShift(terms.argLabel) && isLabel(input, word)) {
      input.acceptToken(terms.argLabel, length)
      return
    }
    if (stack.canShift(terms.paramWord)) {
      input.acceptToken(terms.paramWord, length)
      return
    }
    if (stack.canShift(terms.caseNameWord)) {
      input.acceptToken(terms.caseNameWord, length)
      return
    }
    if (stack.canShift(terms.closureParamWord) && !closureSignatureWords.has(word)) {
      input.acceptToken(terms.closureParamWord, length)
      return
    }
    if (
      stack.canShift(terms.stmtLabel) &&
      peek(input, length) === COLON &&
      labeledWords.has(readWord(input, skipLayout(input, length + 1)))
    ) {
      input.acceptToken(terms.stmtLabel, length)
      return
    }
    if (stack.canShift(terms.accessorWord) && isAccessor(input, word)) {
      input.acceptToken(terms.accessorWord, length)
      return
    }
    if (stack.canShift(terms.Modifier) && modifierWords.has(word)) {
      const end = modifierLength(input, word)
      if (end > 0) {
        input.acceptToken(terms.Modifier, end)
        return
      }
    }
    const next = peek(input, skipSpaces(input, length))
    const startsName = isIdentifierStart(next) || next === BACKTICK
    if (
      stack.canShift(terms.typeModifier) &&
      typeModifiers.has(word) &&
      !nonTypeWords.has(readWord(input, skipSpaces(input, length))) &&
      (startsName || next === PAREN_OPEN || next === BRACKET_OPEN || next === AT) &&
      (isSpace(peek(input, length)) || !stack.canShift(terms.closureOpen))
    ) {
      input.acceptToken(terms.typeModifier, length)
      return
    }
    if (
      prefixKeywords.has(word) &&
      stack.canShift(terms.prefixKeyword) &&
      startsOperand(next) &&
      isSpace(peek(input, length)) &&
      readWord(input, skipSpaces(input, length)) !== 'in'
    ) {
      input.acceptToken(terms.prefixKeyword, length)
      return
    }
    if (word === 'actor' && startsName && stack.canShift(terms.actorKeyword)) {
      input.acceptToken(terms.actorKeyword, length)
    } else if (word === 'macro' && startsName && stack.canShift(terms.macroKeyword)) {
      input.acceptToken(terms.macroKeyword, length)
    }
  },
  { contextual: true },
)

function isLeftBound(input: InputStream): boolean {
  const c = peek(input, -1)
  if (c < 0 || isSpace(c) || isLineBreak(c)) return false
  switch (c) {
    case PAREN_OPEN:
    case BRACKET_OPEN:
    case BRACE_OPEN:
    case COMMA:
    case SEMICOLON:
    case COLON:
      return false
    case SLASH:
      return peek(input, -2) !== ASTERISK
    default:
      return true
  }
}

function isRightBound(input: InputStream, end: number): boolean {
  const c = peek(input, end)
  if (c < 0 || isSpace(c) || isLineBreak(c)) return false
  switch (c) {
    case PAREN_CLOSE:
    case BRACKET_CLOSE:
    case BRACE_CLOSE:
    case COMMA:
    case SEMICOLON:
    case COLON:
      return false
    case SLASH:
      return peek(input, end + 1) !== SLASH && peek(input, end + 1) !== ASTERISK
    default:
      return true
  }
}

const compareOperators = new Set(['<', '<=', '>', '>=', '==', '!=', '===', '!==', '~='])

function binaryTerm(text: string): number {
  switch (text) {
    case '<<':
    case '>>':
    case '&<<':
    case '&>>':
      return terms.shiftOp
    case '*':
    case '/':
    case '%':
    case '&*':
      return terms.multOp
    case '&':
      return terms.multBitOp
    case '+':
    case '-':
    case '&+':
    case '&-':
      return terms.addOp
    case '|':
    case '^':
      return terms.addBitOp
    case '...':
    case '..<':
      return terms.rangeOp
    case '??':
      return terms.nilOp
    case '&&':
      return terms.andOp
    case '||':
      return terms.orOp
    case '=':
      return terms.equals
    case '->':
      return terms.arrow
    case '?':
      return terms.ternaryQuestion
  }
  if (text.startsWith('.')) return terms.customOp
  if (compareOperators.has(text)) return terms.compareOp
  if (text.length > 1 && text.endsWith('=')) return terms.assignOp
  return terms.customOp
}

const typeArgumentChars = new Set([
  SPACE,
  TAB,
  NEWLINE,
  CARRIAGE_RETURN,
  COMMA,
  DOT,
  QUESTION,
  BANG,
  BRACKET_OPEN,
  BRACKET_CLOSE,
  PAREN_OPEN,
  PAREN_CLOSE,
  COLON,
  BACKTICK,
  AMPERSAND,
  AT,
])

function typeArgumentsFollow(input: InputStream): boolean {
  let depth = 1
  let offset = 1
  while (true) {
    const c = peek(input, offset)
    if (c === LESS_THAN) depth++
    else if (c === GREATER_THAN) {
      depth--
      if (depth === 0) break
    } else if (c === DASH && peek(input, offset + 1) === GREATER_THAN) offset++
    else if (c === AMPERSAND && peek(input, offset + 1) === AMPERSAND) return false
    else if (!isIdentifierChar(c) && !typeArgumentChars.has(c)) return false
    offset++
  }
  const next = peek(input, offset + 1)
  return (
    next < 0 ||
    next === PAREN_OPEN ||
    next === DOT ||
    next === PAREN_CLOSE ||
    next === BRACKET_CLOSE ||
    next === COMMA ||
    next === BRACE_CLOSE ||
    next === SEMICOLON ||
    next === COLON ||
    isLineBreak(next) ||
    (next === SPACE && peek(input, offset + 2) === BRACE_OPEN)
  )
}

function regexEnd(input: InputStream): number {
  const first = peek(input, 1)
  if (first < 0 || isSpace(first) || isLineBreak(first) || first === SLASH || first === ASTERISK) {
    return -1
  }
  let offset = 1
  let inClass = false
  while (true) {
    const c = peek(input, offset)
    if (c < 0 || isLineBreak(c)) return -1
    if (c === BACKSLASH) {
      if (peek(input, offset + 1) < 0 || isLineBreak(peek(input, offset + 1))) return -1
      offset += 2
      continue
    }
    if (c === BRACKET_OPEN) inClass = true
    else if (c === BRACKET_CLOSE) inClass = false
    else if (c === SLASH && !inClass) {
      if (isSpace(peek(input, offset - 1))) return -1
      return offset + 1
    }
    offset++
  }
}

function extendedRegexEnd(input: InputStream, hashes: number): number {
  let offset = hashes + 1
  while (true) {
    const c = peek(input, offset)
    if (c < 0) return -1
    if (c === BACKSLASH) {
      offset += peek(input, offset + 1) < 0 ? 1 : 2
      continue
    }
    if (c === SLASH && hashRun(input, offset + 1) >= hashes) return offset + 1 + hashes
    if (isLineBreak(c) && hashes === 0) return -1
    offset++
  }
}

function longRawStringEnd(input: InputStream, hashes: number): number {
  const quotes = quoteRun(input, hashes) >= 3 ? 3 : 1
  let offset = hashes + quotes
  while (true) {
    const c = peek(input, offset)
    if (c < 0) return offset
    if (quoteRun(input, offset) >= quotes && hashRun(input, offset + quotes) >= hashes) {
      return offset + quotes + hashes
    }
    offset++
  }
}

export const operators: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const c = peek(input, 0)
    if (c === HASH) {
      const hashes = hashRun(input, 0)
      const after = peek(input, hashes)
      if (after === SLASH && stack.canShift(terms.RegexLiteral)) {
        const end = extendedRegexEnd(input, hashes)
        if (end > 0) input.acceptToken(terms.RegexLiteral, end)
      } else if (after === QUOTE && hashes > 1 && stack.canShift(terms.longRawString)) {
        input.acceptToken(terms.longRawString, longRawStringEnd(input, hashes))
      }
      return
    }
    if (c === DOT) {
      const next = peek(input, 1)
      if (next !== DOT && (!isOperatorChar(next) || isLeftBound(input))) return
    } else if (!isOperatorChar(c)) {
      return
    }
    if (c === SLASH) {
      const next = peek(input, 1)
      if (next === SLASH || next === ASTERISK) return
      if (stack.canShift(terms.RegexLiteral)) {
        const end = regexEnd(input)
        if (end > 0) {
          input.acceptToken(terms.RegexLiteral, end)
          return
        }
      }
    }
    const end = operatorRunEnd(input, 0)
    if (stack.canShift(terms.attrOp)) {
      input.acceptToken(terms.attrOp, end)
      return
    }
    if (stack.canShift(terms.operatorName)) {
      input.acceptToken(terms.operatorName, end)
      return
    }
    const left = isLeftBound(input)
    if (left && c === QUESTION && stack.canShift(terms.postfixQuestion)) {
      input.acceptToken(terms.postfixQuestion, 1)
      return
    }
    if (left && c === BANG && peek(input, 1) !== EQUALS && stack.canShift(terms.postfixBang)) {
      input.acceptToken(terms.postfixBang, 1)
      return
    }
    if (c === LESS_THAN && end === 1 && stack.canShift(terms.typeArgsStart)) {
      if (!stack.canShift(terms.compareOp) || typeArgumentsFollow(input)) {
        input.acceptToken(terms.typeArgsStart, 1)
        return
      }
    }
    if (c === GREATER_THAN && stack.canShift(terms.typeArgsEnd)) {
      input.acceptToken(terms.typeArgsEnd, 1)
      return
    }
    const text = readText(input, 0, end)
    const right = isRightBound(input, end)
    const binary = binaryTerm(text)
    const reserved = binary === terms.equals || binary === terms.arrow
    let candidates: number[]
    if (reserved) candidates = [binary]
    else if (left && (!right || peek(input, end) === DOT)) {
      candidates = [terms.PostfixOperator, binary, terms.PrefixOperator]
    } else if (!left && right) candidates = [terms.PrefixOperator, binary, terms.PostfixOperator]
    else candidates = [binary, terms.PrefixOperator, terms.PostfixOperator]
    for (const term of candidates) {
      if (stack.canShift(term)) {
        input.acceptToken(term, end)
        return
      }
    }
    input.acceptToken(candidates[0], end)
  },
  { contextual: true },
)
