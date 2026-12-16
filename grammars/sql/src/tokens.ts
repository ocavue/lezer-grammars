// Ported from https://code.haverbeke.berlin/codemirror/lang-sql/src/commit/62abf00f18da6146b8de63f654a48b0faabd9f7a/src/tokens.ts#L1-L336

import type { InputStream } from '@lezer/lr'
import { ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  ASTERISK,
  BACKSLASH,
  BACKTICK,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  COLON,
  COMMA,
  DASH,
  DIGIT_0,
  DIGIT_1,
  DIGIT_9,
  DOLLAR,
  DOT,
  DOUBLE_QUOTE,
  HASH,
  LOWERCASE_A,
  LOWERCASE_B,
  LOWERCASE_E,
  LOWERCASE_F,
  LOWERCASE_N,
  LOWERCASE_Q,
  LOWERCASE_X,
  LOWERCASE_Z,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  PLUS,
  SEMICOLON,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_B,
  UPPERCASE_E,
  UPPERCASE_F,
  UPPERCASE_N,
  UPPERCASE_Q,
  UPPERCASE_X,
  UPPERCASE_Z,
} from './unicode.ts'

function isAlpha(ch: number): boolean {
  return (
    (ch >= UPPERCASE_A && ch <= UPPERCASE_Z) ||
    (ch >= LOWERCASE_A && ch <= LOWERCASE_Z) ||
    (ch >= DIGIT_0 && ch <= DIGIT_9)
  )
}

function isHexDigit(ch: number): boolean {
  return (
    (ch >= DIGIT_0 && ch <= DIGIT_9) ||
    (ch >= LOWERCASE_A && ch <= LOWERCASE_F) ||
    (ch >= UPPERCASE_A && ch <= UPPERCASE_F)
  )
}

function current(input: InputStream): number {
  return input.next
}

function readLiteral(input: InputStream, endQuote: number, backslashEscapes: boolean): void {
  for (let escaped = false; ;) {
    if (input.next < 0) return
    if (input.next === endQuote && !escaped) {
      input.advance()
      return
    }
    escaped = backslashEscapes && !escaped && input.next === BACKSLASH
    input.advance()
  }
}

function readDoubleDollarLiteral(input: InputStream, tag: string): void {
  scan: while (true) {
    if (input.next < 0) return
    if (input.next === DOLLAR) {
      input.advance()
      for (let i = 0; i < tag.length; i++) {
        if (input.next !== tag.charCodeAt(i)) continue scan
        input.advance()
      }
      if (input.next === DOLLAR) {
        input.advance()
        return
      }
    } else {
      input.advance()
    }
  }
}

function readPLSQLQuotedLiteral(input: InputStream, openDelim: number): void {
  const matchingDelim = '[{<('.indexOf(String.fromCharCode(openDelim))
  const closeDelim = matchingDelim < 0 ? openDelim : ']}>)'.charCodeAt(matchingDelim)

  while (true) {
    if (input.next < 0) return
    if (input.next === closeDelim && input.peek(1) === SINGLE_QUOTE) {
      input.advance(2)
      return
    }
    input.advance()
  }
}

function readWord(input: InputStream, result: string): string {
  while (input.next === UNDERSCORE || isAlpha(input.next)) {
    result += String.fromCharCode(input.next)
    input.advance()
  }
  return result
}

function skipWord(input: InputStream): void {
  while (input.next === UNDERSCORE || isAlpha(input.next)) {
    input.advance()
  }
}

function readWordOrQuoted(input: InputStream): void {
  if (input.next === SINGLE_QUOTE || input.next === DOUBLE_QUOTE || input.next === BACKTICK) {
    const quote = input.next
    input.advance()
    readLiteral(input, quote, false)
  } else {
    skipWord(input)
  }
}

function readBits(input: InputStream, endQuote?: number): void {
  while (current(input) === DIGIT_0 || current(input) === DIGIT_1) input.advance()
  if (endQuote && input.next === endQuote) input.advance()
}

function readNumber(input: InputStream, sawDot: boolean): void {
  while (true) {
    if (input.next === DOT) {
      if (sawDot) break
      sawDot = true
    } else if (input.next < DIGIT_0 || input.next > DIGIT_9) {
      break
    }
    input.advance()
  }
  if (input.next === UPPERCASE_E || input.next === LOWERCASE_E) {
    input.advance()
    if (current(input) === PLUS || current(input) === DASH) input.advance()
    while (input.next >= DIGIT_0 && input.next <= DIGIT_9) input.advance()
  }
}

function eol(input: InputStream): void {
  while (!(input.next < 0 || input.next === NEWLINE)) input.advance()
}

function inString(ch: number, str: string): boolean {
  for (let i = 0; i < str.length; i++) if (str.charCodeAt(i) === ch) return true
  return false
}

const Space = ' \t\r\n'

function keywords(keywords: string, types: string): Record<string, number> {
  const result: Record<string, number> = Object.create(null) as Record<string, number>
  result['true'] = result['false'] = terms.Bool
  result['null'] = result['unknown'] = terms.Null
  for (const kw of keywords.split(' ')) if (kw) result[kw] = terms.Keyword
  for (const tp of types.split(' ')) if (tp) result[tp] = terms.Type
  return result
}

interface Dialect {
  backslashEscapes: boolean
  hashComments: boolean
  spaceAfterDashes: boolean
  slashComments: boolean
  doubleQuotedStrings: boolean
  doubleDollarQuotedStrings: boolean
  unquotedBitLiterals: boolean
  treatBitsAsBytes: boolean
  charSetCasts: boolean
  plsqlQuotingMechanism: boolean
  operatorChars: string
  specialVar: string
  identifierQuotes: string
  words: Record<string, number>
}

const SQLTypes =
  'array binary bit boolean char character clob date decimal double float int integer interval large national nchar nclob numeric object precision real smallint time timestamp varchar varying '
const SQLKeywords =
  'absolute action add after all allocate alter and any are as asc assertion at authorization before begin between both breadth by call cascade cascaded case cast catalog check close collate collation column commit condition connect connection constraint constraints constructor continue corresponding count create cross cube current current_date current_default_transform_group current_transform_group_for_type current_path current_role current_time current_timestamp current_user cursor cycle data day deallocate declare default deferrable deferred delete depth deref desc describe descriptor deterministic diagnostics disconnect distinct do domain drop dynamic each else elseif end end-exec equals escape except exception exec execute exists exit external fetch first for foreign found from free full function general get global go goto grant group grouping handle having hold hour identity if immediate in indicator initially inner inout input insert intersect into is isolation join key language last lateral leading leave left level like limit local localtime localtimestamp locator loop map match method minute modifies module month names natural nesting new next no none not of old on only open option or order ordinality out outer output overlaps pad parameter partial path prepare preserve primary prior privileges procedure public read reads recursive redo ref references referencing relative release repeat resignal restrict result return returns revoke right role rollback rollup routine row rows savepoint schema scroll search second section select session session_user set sets signal similar size some space specific specifictype sql sqlexception sqlstate sqlwarning start state static system_user table temporary then timezone_hour timezone_minute to trailing transaction translation treat trigger under undo union unique unnest until update usage user using value values view when whenever where while with without work write year zone '

const standardSQL: Dialect = {
  backslashEscapes: false,
  hashComments: false,
  spaceAfterDashes: false,
  slashComments: false,
  doubleQuotedStrings: false,
  doubleDollarQuotedStrings: false,
  unquotedBitLiterals: false,
  treatBitsAsBytes: false,
  charSetCasts: false,
  plsqlQuotingMechanism: false,
  operatorChars: '*+-%<>!=&|~^/',
  specialVar: '?',
  identifierQuotes: '"',
  words: keywords(SQLKeywords, SQLTypes),
}

function tokensFor(d: Dialect): ExternalTokenizer {
  return new ExternalTokenizer((input) => {
    const { next } = input
    input.advance()
    if (inString(next, Space)) {
      while (inString(input.next, Space)) input.advance()
      input.acceptToken(terms.whitespace)
    } else if (next === DOLLAR && d.doubleDollarQuotedStrings) {
      const tag = readWord(input, '')
      if (input.next === DOLLAR) {
        input.advance()
        readDoubleDollarLiteral(input, tag)
        input.acceptToken(terms.String)
      }
    } else if (next === SINGLE_QUOTE || (next === DOUBLE_QUOTE && d.doubleQuotedStrings)) {
      readLiteral(input, next, d.backslashEscapes)
      input.acceptToken(terms.String)
    } else if (
      (next === HASH && d.hashComments) ||
      (next === SLASH && input.next === SLASH && d.slashComments)
    ) {
      eol(input)
      input.acceptToken(terms.LineComment)
    } else if (
      next === DASH &&
      input.next === DASH &&
      (!d.spaceAfterDashes || input.peek(1) === SPACE)
    ) {
      eol(input)
      input.acceptToken(terms.LineComment)
    } else if (next === SLASH && input.next === ASTERISK) {
      input.advance()
      for (let depth = 1; ;) {
        const cur: number = input.next
        if (input.next < 0) break
        input.advance()
        if (cur === ASTERISK && current(input) === SLASH) {
          depth--
          input.advance()
          if (!depth) break
        } else if (cur === SLASH && input.next === ASTERISK) {
          depth++
          input.advance()
        }
      }
      input.acceptToken(terms.BlockComment)
    } else if ((next === LOWERCASE_E || next === UPPERCASE_E) && input.next === SINGLE_QUOTE) {
      input.advance()
      readLiteral(input, SINGLE_QUOTE, true)
      input.acceptToken(terms.String)
    } else if (
      (next === LOWERCASE_N || next === UPPERCASE_N) &&
      input.next === SINGLE_QUOTE &&
      d.charSetCasts
    ) {
      input.advance()
      readLiteral(input, SINGLE_QUOTE, d.backslashEscapes)
      input.acceptToken(terms.String)
    } else if (next === UNDERSCORE && d.charSetCasts) {
      for (let i = 0; ; i++) {
        if (input.next === SINGLE_QUOTE && i > 1) {
          input.advance()
          readLiteral(input, SINGLE_QUOTE, d.backslashEscapes)
          input.acceptToken(terms.String)
          break
        }
        if (!isAlpha(input.next)) break
        input.advance()
      }
    } else if (
      d.plsqlQuotingMechanism &&
      (next === LOWERCASE_Q || next === UPPERCASE_Q) &&
      input.next === SINGLE_QUOTE &&
      input.peek(1) > 0 &&
      !inString(input.peek(1), Space)
    ) {
      const openDelim = input.peek(1)
      input.advance(2)
      readPLSQLQuotedLiteral(input, openDelim)
      input.acceptToken(terms.String)
    } else if (inString(next, d.identifierQuotes)) {
      const endQuote = next === BRACKET_OPEN ? BRACKET_CLOSE : next
      readLiteral(input, endQuote, false)
      input.acceptToken(terms.QuotedIdentifier)
    } else if (next === PAREN_OPEN) {
      input.acceptToken(terms.ParenL)
    } else if (next === PAREN_CLOSE) {
      input.acceptToken(terms.ParenR)
    } else if (next === BRACE_OPEN) {
      input.acceptToken(terms.BraceL)
    } else if (next === BRACE_CLOSE) {
      input.acceptToken(terms.BraceR)
    } else if (next === BRACKET_OPEN) {
      input.acceptToken(terms.BracketL)
    } else if (next === BRACKET_CLOSE) {
      input.acceptToken(terms.BracketR)
    } else if (next === SEMICOLON) {
      input.acceptToken(terms.Semi)
    } else if (d.unquotedBitLiterals && next === DIGIT_0 && input.next === LOWERCASE_B) {
      input.advance()
      readBits(input)
      input.acceptToken(terms.Bits)
    } else if (
      (next === LOWERCASE_B || next === UPPERCASE_B) &&
      (input.next === SINGLE_QUOTE || input.next === DOUBLE_QUOTE)
    ) {
      const quoteStyle = input.next
      input.advance()
      if (d.treatBitsAsBytes) {
        readLiteral(input, quoteStyle, d.backslashEscapes)
        input.acceptToken(terms.Bytes)
      } else {
        readBits(input, quoteStyle)
        input.acceptToken(terms.Bits)
      }
    } else if (
      (next === DIGIT_0 && (input.next === LOWERCASE_X || input.next === UPPERCASE_X)) ||
      ((next === LOWERCASE_X || next === UPPERCASE_X) && input.next === SINGLE_QUOTE)
    ) {
      const quoted = input.next === SINGLE_QUOTE
      input.advance()
      while (isHexDigit(input.next)) input.advance()
      if (quoted && input.next === SINGLE_QUOTE) input.advance()
      input.acceptToken(terms.Number)
    } else if (next === DOT && input.next >= DIGIT_0 && input.next <= DIGIT_9) {
      readNumber(input, true)
      input.acceptToken(terms.Number)
    } else if (next === DOT) {
      input.acceptToken(terms.Dot)
    } else if (next >= DIGIT_0 && next <= DIGIT_9) {
      readNumber(input, false)
      input.acceptToken(terms.Number)
    } else if (inString(next, d.operatorChars)) {
      while (inString(input.next, d.operatorChars)) input.advance()
      input.acceptToken(terms.Operator)
    } else if (inString(next, d.specialVar)) {
      if (input.next === next) input.advance()
      readWordOrQuoted(input)
      input.acceptToken(terms.SpecialVar)
    } else if (next === COLON || next === COMMA) {
      input.acceptToken(terms.Punctuation)
    } else if (isAlpha(next)) {
      const word = readWord(input, String.fromCharCode(next))
      input.acceptToken(
        input.next === DOT || input.peek(-word.length - 1) === DOT
          ? terms.Identifier
          : (d.words[word.toLowerCase()] ?? terms.Identifier),
      )
    }
  })
}

export const tokens: ExternalTokenizer = tokensFor(standardSQL)
