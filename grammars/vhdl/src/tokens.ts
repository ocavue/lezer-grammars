import { ExternalTokenizer, type InputStream, type Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  APOSTROPHE,
  BACKSLASH,
  BYTE_ORDER_MARK,
  COLON,
  DIVIDE,
  EQUALS,
  LOWER_A,
  LOWER_Z,
  MINUS,
  MULTIPLY,
  NEWLINE,
  NINE,
  NO_BREAK_SPACE,
  PAREN_CLOSE,
  QUOTE,
  RETURN,
  SEMICOLON,
  SPACE,
  SQUARE_CLOSE,
  TAB,
  UNDERSCORE,
  UPPER_A,
  UPPER_Z,
  ZERO,
} from './unicode.ts'

const reserved = new Set([
  'abs',
  'access',
  'after',
  'alias',
  'all',
  'and',
  'architecture',
  'array',
  'assert',
  'attribute',
  'begin',
  'block',
  'body',
  'buffer',
  'bus',
  'case',
  'component',
  'configuration',
  'constant',
  'context',
  'disconnect',
  'downto',
  'else',
  'elsif',
  'end',
  'entity',
  'exit',
  'file',
  'for',
  'force',
  'function',
  'generate',
  'generic',
  'group',
  'guarded',
  'if',
  'impure',
  'in',
  'inertial',
  'inout',
  'is',
  'label',
  'library',
  'linkage',
  'literal',
  'loop',
  'map',
  'mod',
  'nand',
  'new',
  'next',
  'nor',
  'not',
  'null',
  'of',
  'on',
  'open',
  'or',
  'others',
  'out',
  'package',
  'parameter',
  'port',
  'postponed',
  'procedure',
  'process',
  'protected',
  'pure',
  'range',
  'record',
  'register',
  'reject',
  'release',
  'rem',
  'report',
  'return',
  'rol',
  'ror',
  'select',
  'severity',
  'shared',
  'signal',
  'sla',
  'sll',
  'sra',
  'srl',
  'subtype',
  'then',
  'to',
  'transport',
  'type',
  'unaffected',
  'units',
  'until',
  'use',
  'variable',
  'wait',
  'when',
  'while',
  'with',
  'xnor',
  'xor',
])

const structural = new Map<string, number>([
  ['entity', terms.entityKw],
  ['architecture', terms.architectureKw],
  ['package', terms.packageKw],
  ['body', terms.bodyKw],
  ['configuration', terms.configurationKw],
  ['context', terms.contextKw],
  ['function', terms.functionKw],
  ['procedure', terms.procedureKw],
  ['pure', terms.pureKw],
  ['impure', terms.pureKw],
  ['process', terms.processKw],
  ['block', terms.blockKw],
  ['if', terms.ifKw],
  ['then', terms.thenKw],
  ['elsif', terms.elsifKw],
  ['else', terms.elseKw],
  ['case', terms.caseKw],
  ['when', terms.whenKw],
  ['loop', terms.loopKw],
  ['while', terms.whileKw],
  ['for', terms.forKw],
  ['generate', terms.generateKw],
  ['component', terms.componentKw],
  ['record', terms.recordKw],
  ['protected', terms.protectedKw],
  ['units', terms.unitsKw],
  ['begin', terms.beginKw],
  ['is', terms.isKw],
  ['new', terms.newKw],
  ['use', terms.useKw],
  ['type', terms.typeKw],
  ['subtype', terms.subtypeKw],
  ['signal', terms.objectKw],
  ['variable', terms.objectKw],
  ['constant', terms.objectKw],
  ['file', terms.objectKw],
  ['shared', terms.objectKw],
  ['alias', terms.aliasKw],
])

const bitStringPrefixes = new Set(['b', 'o', 'x', 'd', 'ub', 'uo', 'ux', 'sb', 'so', 'sx'])

function isDigit(code: number): boolean {
  return code >= ZERO && code <= NINE
}

function isLetter(code: number): boolean {
  return (
    (code >= LOWER_A && code <= LOWER_Z) ||
    (code >= UPPER_A && code <= UPPER_Z) ||
    (code > NO_BREAK_SPACE && code !== MULTIPLY && code !== DIVIDE && code !== BYTE_ORDER_MARK)
  )
}

function isWordChar(code: number): boolean {
  return isLetter(code) || isDigit(code) || code === UNDERSCORE
}

function isSpace(code: number): boolean {
  return (
    code === SPACE || code === TAB || code === NEWLINE || code === RETURN || code === NO_BREAK_SPACE
  )
}

function skipSpace(input: InputStream, offset: number): number {
  while (isSpace(input.peek(offset))) offset++
  return offset
}

function readWord(input: InputStream, offset: number): string {
  let word = ''
  for (let code = input.peek(offset); isWordChar(code); code = input.peek(++offset)) {
    word += String.fromCharCode(code)
  }
  return word
}

function skipSpaceAndComments(input: InputStream, offset: number): number {
  while (true) {
    offset = skipSpace(input, offset)
    if (input.peek(offset) !== MINUS || input.peek(offset + 1) !== MINUS) return offset
    while (input.peek(offset) >= 0 && input.peek(offset) !== NEWLINE) offset++
  }
}

function previousWord(input: InputStream): string {
  let offset = -1
  while (isWordChar(input.peek(offset))) offset--
  return readWord(input, offset + 1).toLowerCase()
}

function endsAlternative(input: InputStream, length: number): boolean {
  let offset = skipSpace(input, length)
  const label = readWord(input, offset)
  if (reserved.has(label.toLowerCase())) return false
  offset = skipSpace(input, offset + label.length)
  if (input.peek(offset) !== SEMICOLON) return false
  offset = skipSpaceAndComments(input, offset + 1)
  const next = readWord(input, offset).toLowerCase()
  if (next === 'elsif' || next === 'else' || next === 'when') return true
  if (next !== 'end') return false
  offset = skipSpace(input, offset + next.length)
  return readWord(input, offset).toLowerCase() === 'generate'
}

function stringEnd(input: InputStream, offset: number): number {
  while (true) {
    const code = input.peek(offset)
    if (code < 0 || code === NEWLINE || code === RETURN) return offset
    offset++
    if (code === QUOTE) return offset
  }
}

function keyword(word: string, length: number, input: InputStream, stack: Stack): number {
  if (word === 'end') {
    const after = skipSpace(input, length)
    if (readWord(input, after).toLowerCase() === 'for' && stack.canShift(terms.endForKw)) {
      return terms.endForKw
    }
    if (endsAlternative(input, length) && stack.canShift(terms.alternativeEndKw)) {
      return terms.alternativeEndKw
    }
    return terms.endKw
  }
  if (word === 'postponed') {
    const after = skipSpace(input, length)
    if (readWord(input, after).toLowerCase() === 'process' && stack.canShift(terms.postponedKw)) {
      return terms.postponedKw
    }
    return terms.Keyword
  }
  const term = structural.get(word)
  if (term === undefined) return terms.Keyword
  return stack.canShift(term) ? term : terms.Keyword
}

function identifierTerm(length: number, input: InputStream, stack: Stack): number {
  const after = skipSpace(input, length)
  if (input.peek(after) !== COLON || input.peek(after + 1) === EQUALS) return terms.identifier
  const next = readWord(input, skipSpace(input, after + 1)).toLowerCase()
  if (next === 'generate' && stack.canShift(terms.alternativeLabel)) return terms.alternativeLabel
  return stack.canShift(terms.labelName) ? terms.labelName : terms.identifier
}

function readExtendedIdentifier(input: InputStream): number {
  let offset = 1
  while (true) {
    const code = input.peek(offset)
    if (code < 0 || code === NEWLINE || code === RETURN) return offset
    offset++
    if (code === BACKSLASH) {
      if (input.peek(offset) !== BACKSLASH) return offset
      offset++
    }
  }
}

function tick(input: InputStream): void {
  const previous = input.peek(-1)
  if (
    (isWordChar(previous) && !reserved.has(previousWord(input))) ||
    previous === PAREN_CLOSE ||
    previous === SQUARE_CLOSE ||
    previous === BACKSLASH
  ) {
    input.acceptToken(terms.Tick, 1)
    return
  }
  const content = input.peek(1)
  if (content >= 0 && content !== NEWLINE && content !== RETURN && input.peek(2) === APOSTROPHE) {
    input.acceptToken(terms.Character, 3)
    return
  }
  input.acceptToken(terms.Tick, 1)
}

function digitBitString(input: InputStream): void {
  let offset = 0
  while (isDigit(input.peek(offset)) || input.peek(offset) === UNDERSCORE) offset++
  const word = readWord(input, offset)
  if (input.peek(offset + word.length) !== QUOTE || !bitStringPrefixes.has(word.toLowerCase()))
    return
  input.acceptToken(terms.BitString, stringEnd(input, offset + word.length + 1))
}

export const words: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next === APOSTROPHE) {
      tick(input)
      return
    }
    if (next === BACKSLASH) {
      const length = readExtendedIdentifier(input)
      if (stack.canShift(terms.AttributeName)) {
        input.acceptToken(terms.AttributeName, length)
      } else {
        input.acceptToken(identifierTerm(length, input, stack), length)
      }
      return
    }
    if (isDigit(next)) {
      digitBitString(input)
      return
    }
    if (!isLetter(next)) return
    const text = readWord(input, 0)
    const length = text.length
    const word = text.toLowerCase()
    if (input.peek(length) === QUOTE && bitStringPrefixes.has(word)) {
      input.acceptToken(terms.BitString, stringEnd(input, length + 1))
      return
    }
    if (stack.canShift(terms.AttributeName)) {
      input.acceptToken(terms.AttributeName, length)
      return
    }
    if (reserved.has(word)) {
      input.acceptToken(keyword(word, length, input, stack), length)
      return
    }
    input.acceptToken(identifierTerm(length, input, stack), length)
  },
  { contextual: true },
)
