import { ExternalTokenizer } from '@lezer/lr'
import type { InputStream, Stack } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  BACKSLASH,
  BACKTICK,
  BOM,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARET,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  DOLLAR,
  DOUBLE_QUOTE,
  EQUALS,
  EXCLAMATION,
  FORM_FEED,
  HASH,
  HIGH_SURROGATE_END,
  HIGH_SURROGATE_START,
  LOWER_A,
  LOWER_B,
  LOWER_F,
  LOWER_O,
  LOWER_R,
  LOWER_S,
  LOWER_U,
  LOWER_X,
  MINUS,
  NEWLINE,
  NINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  QUESTION,
  QUOTE,
  SEMICOLON,
  SEVEN,
  SPACE,
  TAB,
  UNDERSCORE,
  UPPER_A,
  UPPER_B,
  UPPER_C,
  UPPER_F,
  UPPER_H,
  UPPER_M,
  UPPER_N,
  UPPER_O,
  UPPER_R,
  UPPER_S,
  UPPER_U,
  UPPER_X,
  ZERO,
} from './unicode.ts'

const specialKeywords = new Set([
  'and',
  'and-let*',
  'catch',
  'cl-block',
  'cl-case',
  'cl-destructuring-bind',
  'cl-flet',
  'cl-flet*',
  'cl-labels',
  'cl-letf',
  'cl-letf*',
  'cl-loop',
  'cl-return',
  'cl-return-from',
  'cl-typecase',
  'cond',
  'condition-case',
  'condition-case-unless-debug',
  'declare',
  'dlet',
  'dolist',
  'dotimes',
  'eval-and-compile',
  'eval-when-compile',
  'function',
  'if',
  'if-let',
  'if-let*',
  'ignore-error',
  'ignore-errors',
  'interactive',
  'lambda',
  'let',
  'let*',
  'letrec',
  'named-let',
  'not',
  'or',
  'pcase',
  'pcase-dolist',
  'pcase-exhaustive',
  'pcase-let',
  'pcase-let*',
  'pcase-setq',
  'prog1',
  'prog2',
  'progn',
  'quote',
  'save-current-buffer',
  'save-excursion',
  'save-match-data',
  'save-restriction',
  'save-window-excursion',
  'setf',
  'setq',
  'setq-default',
  'setq-local',
  'throw',
  'unless',
  'unwind-protect',
  'when',
  'when-let',
  'when-let*',
  'while',
  'while-let',
  'with-current-buffer',
  'with-eval-after-load',
  'with-temp-buffer',
])

const defKeywords = new Set([
  'define-advice',
  'define-globalized-minor-mode',
  'defadvice',
  'use-package',
])

const defKeywords1 = new Set(['cl-defstruct', 'define-minor-mode'])

const defunKeywords = new Set([
  'cl-defgeneric',
  'cl-defmacro',
  'cl-defsubst',
  'cl-defun',
  'define-inline',
  'defmacro',
  'defsubst',
  'defun',
  'ert-deftest',
])

const defvarKeywords = new Set([
  'defconst',
  'defcustom',
  'defface',
  'defgroup',
  'defvar',
  'defvar-local',
])

const letKeywords = new Set(['dlet', 'let', 'let*', 'letrec', 'pcase-let', 'pcase-let*'])

const defKeywords3 = new Set(['defclass', 'define-derived-mode'])

const modifiers = new Set([UPPER_A, UPPER_C, UPPER_H, UPPER_M, UPPER_S, LOWER_S])

const radixPrefixes = new Set([UPPER_B, UPPER_O, UPPER_X, LOWER_B, LOWER_O, LOWER_X])

const numberPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e(?:[+-]?\d+|\+INF|\+NaN))?$/

function isDelimiter(char: number): boolean {
  return (
    char < 0 ||
    char === SPACE ||
    char === TAB ||
    char === NEWLINE ||
    char === CARRIAGE_RETURN ||
    char === FORM_FEED ||
    char === BOM ||
    char === PAREN_OPEN ||
    char === PAREN_CLOSE ||
    char === BRACKET_OPEN ||
    char === BRACKET_CLOSE ||
    char === DOUBLE_QUOTE ||
    char === QUOTE ||
    char === SEMICOLON ||
    char === BACKTICK ||
    char === COMMA
  )
}

function isDigit(char: number): boolean {
  return char >= ZERO && char <= NINE
}

function isOctalDigit(char: number): boolean {
  return char >= ZERO && char <= SEVEN
}

function isHexDigit(char: number): boolean {
  return (
    isDigit(char) || (char >= UPPER_A && char <= UPPER_F) || (char >= LOWER_A && char <= LOWER_F)
  )
}

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function charLength(input: InputStream, offset: number): number {
  const char = peek(input, offset)
  return char >= HIGH_SURROGATE_START && char <= HIGH_SURROGATE_END && peek(input, offset + 1) >= 0
    ? 2
    : 1
}

interface Atom {
  end: number
  text: string
  escaped: boolean
}

function readAtom(input: InputStream, start: number): Atom {
  let end = start
  let text = ''
  let escaped = false
  while (true) {
    const char = peek(input, end)
    if (char === BACKSLASH) {
      escaped = true
      if (peek(input, end + 1) < 0) return { end: end + 1, text, escaped }
      end += 1 + charLength(input, end + 1)
      continue
    }
    if (isDelimiter(char)) return { end, text, escaped }
    text += String.fromCharCode(char)
    end++
  }
}

function lineEnd(input: InputStream, start: number): number {
  let end = start
  while (true) {
    const char = peek(input, end)
    if (char < 0 || char === NEWLINE) return end
    end++
  }
}

function readBraced(input: InputStream, start: number): number {
  let end = start
  while (true) {
    const char = peek(input, end)
    if (char < 0 || char === NEWLINE) return end
    end++
    if (char === BRACE_CLOSE) return end
  }
}

function readCharacterBody(input: InputStream, start: number): number {
  let end = start
  while (true) {
    const char = peek(input, end)
    if (char < 0) return end
    if (char !== BACKSLASH) return end + charLength(input, end)
    const next = peek(input, end + 1)
    if (next < 0) return end + 1
    if (modifiers.has(next) && peek(input, end + 2) === MINUS) {
      end += 3
      continue
    }
    if (next === CARET) {
      end += 2
      continue
    }
    if (next === UPPER_N && peek(input, end + 2) === BRACE_OPEN) {
      return readBraced(input, end + 3)
    }
    if (next === LOWER_X || next === LOWER_U || next === UPPER_U) {
      end += 2
      while (isHexDigit(peek(input, end))) end++
      return end
    }
    if (isOctalDigit(next)) {
      end += 2
      for (let i = 0; i < 2 && isOctalDigit(peek(input, end)); i++) end++
      return end
    }
    return end + 1 + charLength(input, end + 1)
  }
}

function classifySymbol(atom: Atom, stack: Stack): number {
  const text = atom.text
  if (!atom.escaped) {
    if (text === '.' && stack.canShift(terms.Dot)) return terms.Dot
    if (numberPattern.test(text)) return terms.Number
    if (text.startsWith(':') && text.length > 1) return terms.Keyword
    if (text === 'nil' && stack.canShift(terms.Nil)) return terms.Nil
    if (text === 't' && stack.canShift(terms.T)) return terms.T
  }
  if (stack.canShift(terms.DefName)) return terms.DefName
  if (!atom.escaped) {
    if (defKeywords1.has(text) && stack.canShift(terms.DefKeyword1)) return terms.DefKeyword1
    if (defunKeywords.has(text) && stack.canShift(terms.DefunKeyword)) return terms.DefunKeyword
    if (defvarKeywords.has(text) && stack.canShift(terms.DefvarKeyword)) return terms.DefvarKeyword
    if (text === 'cl-defmethod' && stack.canShift(terms.MethodKeyword)) return terms.MethodKeyword
    if (text === 'lambda' && stack.canShift(terms.LambdaKeyword)) return terms.LambdaKeyword
    if (letKeywords.has(text) && stack.canShift(terms.LetKeyword)) return terms.LetKeyword
    if (defKeywords3.has(text) && stack.canShift(terms.DefKeyword3)) return terms.DefKeyword3
    if (defKeywords.has(text) && stack.canShift(terms.DefKeyword)) return terms.DefKeyword
    if (specialKeywords.has(text) && stack.canShift(terms.SpecialKeyword)) {
      return terms.SpecialKeyword
    }
  }
  if (stack.canShift(terms.Operator)) return terms.Operator
  return terms.Symbol
}

function readHash(input: InputStream): void {
  const next = peek(input, 1)
  if (next === EXCLAMATION) {
    input.acceptToken(terms.Comment, lineEnd(input, 2))
    return
  }
  if (radixPrefixes.has(next)) {
    input.acceptToken(terms.Number, readAtom(input, 2).end)
    return
  }
  if (isDigit(next)) {
    let end = 2
    while (isDigit(peek(input, end))) end++
    const after = peek(input, end)
    if (after === LOWER_R || after === UPPER_R) {
      input.acceptToken(terms.Number, readAtom(input, end + 1).end)
    } else if (after === EQUALS) {
      input.acceptToken(terms.labelStart, end + 1)
    } else if (after === HASH) {
      input.acceptToken(terms.LabelReference, end + 1)
    }
    return
  }
  if (next === COLON || next === UNDERSCORE) {
    input.acceptToken(terms.Symbol, readAtom(input, 2).end)
    return
  }
  if (next === HASH || next === DOLLAR) input.acceptToken(terms.Symbol, 2)
}

function isCookie(input: InputStream): boolean {
  for (let i = 0; i < 6; i++) {
    if (peek(input, i) !== (i < 3 ? SEMICOLON : HASH)) return false
  }
  return true
}

export const atoms: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const char = input.next
    if (char === SEMICOLON) {
      input.acceptToken(isCookie(input) ? terms.AutoloadCookie : terms.Comment, lineEnd(input, 0))
      return
    }
    if (char === QUESTION) {
      input.acceptToken(terms.Character, readCharacterBody(input, 1))
      return
    }
    if (char === HASH) {
      readHash(input)
      return
    }
    if (isDelimiter(char)) return
    const atom = readAtom(input, 0)
    input.acceptToken(classifySymbol(atom, stack), atom.end)
  },
  { contextual: true },
)
