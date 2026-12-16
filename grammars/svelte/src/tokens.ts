import type { InputStream, Stack } from '@lezer/lr'
import { ContextTracker, ExternalTokenizer } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import {
  AMPERSAND,
  ASTERISK,
  AT,
  BACKSLASH,
  BACKTICK,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  CARET,
  CARRIAGE_RETURN,
  COLON,
  COMMA,
  DASH,
  DIGIT_NINE,
  DIGIT_ZERO,
  DOLLAR,
  DOT,
  DOUBLE_QUOTE,
  EQUALS,
  EXCLAMATION,
  GREATER_THAN,
  HASH,
  LESS_THAN,
  LOWERCASE_A,
  LOWERCASE_Z,
  NEWLINE,
  NON_ASCII_START,
  PAREN_CLOSE,
  PAREN_OPEN,
  PERCENT,
  PIPE,
  PLUS,
  QUESTION,
  SEMICOLON,
  SINGLE_QUOTE,
  SLASH,
  SPACE,
  TAB,
  TILDE,
  UNDERSCORE,
  UPPERCASE_A,
  UPPERCASE_Z,
} from './unicode.ts'

const voidElements = new Set([
  'area',
  'base',
  'br',
  'col',
  'command',
  'embed',
  'hr',
  'img',
  'input',
  'keygen',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
])

const implicitlyClosed = new Set([
  'dd',
  'li',
  'optgroup',
  'option',
  'p',
  'rp',
  'rt',
  'tbody',
  'td',
  'tfoot',
  'th',
  'tr',
])

const pClosers = [
  'address',
  'article',
  'aside',
  'blockquote',
  'div',
  'dl',
  'fieldset',
  'footer',
  'form',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'header',
  'hgroup',
  'hr',
  'main',
  'menu',
  'nav',
  'ol',
  'p',
  'pre',
  'section',
  'table',
  'ul',
]

const closeOnOpen = new Map<string, Set<string>>([
  ['li', new Set(['li'])],
  ['dt', new Set(['dt', 'dd'])],
  ['dd', new Set(['dt', 'dd'])],
  ['p', new Set(pClosers)],
  ['rt', new Set(['rt', 'rp'])],
  ['rp', new Set(['rt', 'rp'])],
  ['optgroup', new Set(['optgroup'])],
  ['option', new Set(['option', 'optgroup'])],
  ['thead', new Set(['tbody', 'tfoot'])],
  ['tbody', new Set(['tbody', 'tfoot'])],
  ['tfoot', new Set(['tbody'])],
  ['tr', new Set(['tr', 'tbody'])],
  ['td', new Set(['td', 'th', 'tr'])],
  ['th', new Set(['td', 'th', 'tr'])],
])

const blockNames = new Set(['if', 'each', 'await', 'key', 'snippet'])

const directiveNames = new Set([
  'on',
  'bind',
  'class',
  'style',
  'use',
  'transition',
  'in',
  'out',
  'animate',
  'let',
])

const regexPrefixes = new Set([
  PAREN_OPEN,
  COMMA,
  EQUALS,
  COLON,
  BRACKET_OPEN,
  EXCLAMATION,
  AMPERSAND,
  PIPE,
  QUESTION,
  BRACE_OPEN,
  BRACE_CLOSE,
  SEMICOLON,
  PLUS,
  DASH,
  ASTERISK,
  PERCENT,
  LESS_THAN,
  GREATER_THAN,
  TILDE,
  CARET,
])

class ElementContext {
  readonly name: string
  readonly block: boolean
  readonly parent: ElementContext | null
  readonly closedChild: boolean
  readonly hash: number

  constructor(name: string, block: boolean, parent: ElementContext | null, closedChild: boolean) {
    this.name = name
    this.block = block
    this.parent = parent
    this.closedChild = closedChild
    let hash = (parent ? parent.hash : 0) + (block ? 7 : 3) + (closedChild ? 11 : 0)
    for (let index = 0; index < name.length; index++) {
      hash = (Math.imul(hash, 31) + name.charCodeAt(index)) % 0x7fffffff
    }
    this.hash = hash
  }
}

function getContext(stack: Stack): ElementContext | null {
  return stack.context as ElementContext | null
}

function peek(input: InputStream, offset: number): number {
  return input.peek(offset)
}

function isSpace(char: number): boolean {
  return char === SPACE || char === TAB || char === NEWLINE || char === CARRIAGE_RETURN
}

function isLetter(char: number): boolean {
  return (
    (char >= UPPERCASE_A && char <= UPPERCASE_Z) || (char >= LOWERCASE_A && char <= LOWERCASE_Z)
  )
}

function isWordChar(char: number): boolean {
  return (
    isLetter(char) ||
    (char >= DIGIT_ZERO && char <= DIGIT_NINE) ||
    char === UNDERSCORE ||
    char === DOLLAR
  )
}

function isTagNameChar(char: number): boolean {
  return (
    isWordChar(char) || char === DASH || char === DOT || char === COLON || char >= NON_ASCII_START
  )
}

function isAttributeNameChar(char: number): boolean {
  return (
    char >= 0 &&
    !isSpace(char) &&
    char !== DOUBLE_QUOTE &&
    char !== SINGLE_QUOTE &&
    char !== LESS_THAN &&
    char !== GREATER_THAN &&
    char !== SLASH &&
    char !== EQUALS &&
    char !== PIPE &&
    char !== BRACE_OPEN &&
    char !== BRACE_CLOSE
  )
}

function readWhile(input: InputStream, offset: number, test: (char: number) => boolean): string {
  let text = ''
  for (let char = peek(input, offset); test(char); char = peek(input, ++offset)) {
    text += String.fromCharCode(char)
  }
  return text
}

function tagNameAfter(input: InputStream, offset: number): string {
  return readWhile(input, offset, isTagNameChar)
}

function wordAfter(input: InputStream, offset: number): string {
  return readWhile(input, offset, isWordChar)
}

function findElement(context: ElementContext | null, name: string): boolean {
  for (let current = context; current && !current.block; current = current.parent) {
    if (current.name === name) return true
  }
  return false
}

function findBlock(context: ElementContext | null, name?: string): boolean {
  for (let current = context; current; current = current.parent) {
    if (current.block && (name === undefined || current.name === name)) return true
  }
  return false
}

const elementStarts = new Set([
  terms.StartTag,
  terms.StartScriptTag,
  terms.StartStyleTag,
  terms.StartTextareaTag,
  terms.StartSelfClosingTag,
])

const elementOpens = new Set([
  terms.OpenTag,
  terms.OpenScriptTag,
  terms.OpenStyleTag,
  terms.OpenTextareaTag,
])

const blockOpens = new Set([
  terms.IfOpen,
  terms.EachOpen,
  terms.AwaitOpen,
  terms.KeyOpen,
  terms.SnippetOpen,
])

const blockNodes = new Set([
  terms.IfBlock,
  terms.EachBlock,
  terms.AwaitBlock,
  terms.KeyBlock,
  terms.SnippetBlock,
])

function withClosedChild(context: ElementContext, closedChild: boolean): ElementContext {
  return new ElementContext(context.name, context.block, context.parent, closedChild)
}

export const elementContext: ContextTracker<ElementContext | null> =
  new ContextTracker<ElementContext | null>({
    start: null,
    shift(context, term, _stack, input) {
      if (term === terms.implicitCloseTag) return context && withClosedChild(context, true)
      if (context?.closedChild) context = withClosedChild(context, false)
      if (elementStarts.has(term))
        return new ElementContext(tagNameAfter(input, 1), false, context, false)
      if (term === terms.blockStart)
        return new ElementContext(wordAfter(input, 2), true, context, false)
      return context
    },
    reduce(context, term) {
      if (!context || !(term === terms.Element || blockNodes.has(term))) return context
      return context.closedChild && context.parent
        ? withClosedChild(context.parent, true)
        : context.parent
    },
    reuse(context, node, _stack, input) {
      const type = node.type.id
      if (elementStarts.has(type) || elementOpens.has(type)) {
        return new ElementContext(tagNameAfter(input, 1), false, context, false)
      }
      if (type === terms.blockStart || blockOpens.has(type)) {
        return new ElementContext(wordAfter(input, 2), true, context, false)
      }
      return context
    },
    hash(context) {
      return context ? context.hash : 0
    },
    strict: false,
  })

function readTag(input: InputStream, stack: Stack): void {
  const close = peek(input, 1) === SLASH
  const offset = close ? 2 : 1
  const next = peek(input, offset)
  if (next === EXCLAMATION || next === QUESTION) return
  const name = tagNameAfter(input, offset)
  if (!name) {
    input.acceptToken(close ? terms.IncompleteCloseTag : terms.IncompleteTag, offset)
    return
  }

  const context = getContext(stack)
  const element = context && !context.block ? context : null
  if (close) {
    if (element && element.name === name) {
      input.acceptToken(terms.StartCloseTag, 2)
    } else if (context && context.block && findElement(context.parent, name)) {
      input.acceptToken(terms.missingBlockClose)
    } else if (
      element &&
      (implicitlyClosed.has(element.name) || findElement(element.parent, name))
    ) {
      input.acceptToken(terms.missingCloseTag)
    } else {
      input.acceptToken(terms.MismatchedStartCloseTag, 2)
    }
    return
  }

  if (name === 'script') {
    input.acceptToken(terms.StartScriptTag, 1)
  } else if (name === 'style') {
    input.acceptToken(terms.StartStyleTag, 1)
  } else if (name === 'textarea') {
    input.acceptToken(terms.StartTextareaTag, 1)
  } else if (voidElements.has(name)) {
    input.acceptToken(terms.StartSelfClosingTag, 1)
  } else if (element && !element.closedChild && closeOnOpen.get(element.name)?.has(name)) {
    input.acceptToken(terms.implicitCloseTag)
  } else {
    input.acceptToken(terms.StartTag, 1)
  }
}

function acceptBrace(input: InputStream, stack: Stack, token: number, length: number): void {
  if (stack.canShift(token)) input.acceptToken(token, length)
  else if (stack.canShift(terms.braceOpen)) input.acceptToken(terms.braceOpen, 1)
}

function acceptMismatched(input: InputStream, stack: Stack): void {
  let length = 2
  for (
    let char = peek(input, length);
    char >= 0 && char !== NEWLINE;
    char = peek(input, ++length)
  ) {
    if (char === BRACE_CLOSE) {
      length++
      break
    }
  }
  acceptBrace(input, stack, terms.MismatchedBlockTag, length)
}

function readBrace(input: InputStream, stack: Stack): void {
  const context = getContext(stack)
  const marker = peek(input, 1)
  if (marker === HASH) {
    if (blockNames.has(wordAfter(input, 2)) && stack.canShift(terms.blockStart)) {
      acceptBrace(input, stack, terms.blockStart, 2)
      return
    }
  } else if (marker === COLON && isLetter(peek(input, 2))) {
    if (!findBlock(context)) acceptMismatched(input, stack)
    else if (context && context.block) acceptBrace(input, stack, terms.branchStart, 2)
    else acceptBrace(input, stack, terms.missingCloseTag, 0)
    return
  } else if (marker === SLASH && isLetter(peek(input, 2))) {
    const name = wordAfter(input, 2)
    if (context && context.block && context.name === name) {
      acceptBrace(input, stack, terms.blockCloseStart, 2)
    } else if (findBlock(context, name)) {
      acceptBrace(
        input,
        stack,
        context && context.block ? terms.missingBlockClose : terms.missingCloseTag,
        0,
      )
    } else {
      acceptMismatched(input, stack)
    }
    return
  } else if (marker === AT) {
    const name = wordAfter(input, 2)
    const isConst = name === 'const' && isSpace(peek(input, 2 + name.length))
    acceptBrace(input, stack, isConst ? terms.constTagStart : terms.tagStart, 2)
    return
  }

  let start = 1
  while (isSpace(peek(input, start))) start++
  const name = wordAfter(input, start)
  const isDeclaration =
    (name === 'let' || name === 'const') && isSpace(peek(input, start + name.length))
  acceptBrace(input, stack, isDeclaration ? terms.declarationStart : terms.braceOpen, 1)
}

export const contentTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next === LESS_THAN) {
      readTag(input, stack)
    } else if (next === BRACE_OPEN) {
      readBrace(input, stack)
    } else if (next < 0) {
      const context = getContext(stack)
      if (context)
        input.acceptToken(context.block ? terms.missingBlockClose : terms.missingCloseTag)
    }
  },
  { contextual: true },
)

function rawTextTokenizer(
  tag: string,
  textToken: number,
  endToken: number,
  hasMarkup: boolean,
): ExternalTokenizer {
  const lastState = 2 + tag.length
  return new ExternalTokenizer((input) => {
    for (let state = 0, matched = 0, index = 0; ; index++) {
      const next = input.next
      if (next < 0 || (hasMarkup && state === 0 && (next === BRACE_OPEN || next === AMPERSAND))) {
        if (index) input.acceptToken(textToken)
        break
      }
      if (
        (state === 0 && next === LESS_THAN) ||
        (state === 1 && next === SLASH) ||
        (state >= 2 && state < lastState && (next | 32) === tag.charCodeAt(state - 2))
      ) {
        state++
        matched++
      } else if (state === lastState && isSpace(next)) {
        matched++
      } else if (state === lastState && next === GREATER_THAN) {
        if (index > matched) input.acceptToken(textToken, -matched)
        else input.acceptToken(endToken, -(matched - 2))
        break
      } else if ((next === NEWLINE || next === CARRIAGE_RETURN) && index) {
        input.acceptToken(textToken, 1)
        break
      } else {
        state = next === LESS_THAN ? 1 : 0
        matched = state
      }
      input.advance()
    }
  })
}

export const scriptTokens: ExternalTokenizer = rawTextTokenizer(
  'script',
  terms.scriptText,
  terms.StartCloseScriptTag,
  false,
)

export const styleTokens: ExternalTokenizer = rawTextTokenizer(
  'style',
  terms.styleText,
  terms.StartCloseStyleTag,
  false,
)

export const textareaTokens: ExternalTokenizer = rawTextTokenizer(
  'textarea',
  terms.textareaText,
  terms.StartCloseTextareaTag,
  true,
)

export const commentTokens: ExternalTokenizer = new ExternalTokenizer((input) => {
  for (let dashes = 0, index = 0; ; index++) {
    const next = input.next
    if (next < 0) {
      if (index) input.acceptToken(terms.commentContent)
      break
    }
    if (next === DASH) {
      dashes++
    } else if (next === GREATER_THAN && dashes >= 2) {
      if (index >= 3) input.acceptToken(terms.commentContent, -2)
      break
    } else {
      dashes = 0
    }
    input.advance()
  }
})

function isTagEnd(input: InputStream, offset: number): boolean {
  const char = peek(input, offset)
  return char === GREATER_THAN || (char === SLASH && peek(input, offset + 1) === GREATER_THAN)
}

function lengthWhile(input: InputStream, test: (char: number, offset: number) => boolean): number {
  let offset = 0
  while (peek(input, offset) >= 0 && test(peek(input, offset), offset)) offset++
  return offset
}

function isDirectivePartChar(input: InputStream, char: number, offset: number): boolean {
  return (
    !isSpace(char) &&
    char !== PIPE &&
    char !== EQUALS &&
    char !== DOUBLE_QUOTE &&
    char !== SINGLE_QUOTE &&
    char !== BRACE_OPEN &&
    char !== BRACE_CLOSE &&
    char !== LESS_THAN &&
    !isTagEnd(input, offset)
  )
}

function isUnquotedValueChar(input: InputStream, char: number, offset: number): boolean {
  return (
    !isSpace(char) &&
    char !== DOUBLE_QUOTE &&
    char !== SINGLE_QUOTE &&
    char !== BACKTICK &&
    char !== EQUALS &&
    char !== LESS_THAN &&
    char !== BRACE_OPEN &&
    !isTagEnd(input, offset)
  )
}

function isRawTextElement(context: ElementContext | null): boolean {
  return !!context && !context.block && (context.name === 'script' || context.name === 'style')
}

function readTagBrace(input: InputStream, stack: Stack): void {
  const previous = peek(input, -1)
  if (!isSpace(previous) && previous !== EQUALS && stack.canShift(terms.joinedBrace)) {
    input.acceptToken(terms.joinedBrace, 1)
  } else if (
    peek(input, 1) === DOT &&
    peek(input, 2) === DOT &&
    peek(input, 3) === DOT &&
    stack.canShift(terms.spreadStart)
  ) {
    input.acceptToken(terms.spreadStart, 4)
  } else if (peek(input, 1) === AT && stack.canShift(terms.attributeTagStart)) {
    input.acceptToken(terms.attributeTagStart, 2)
  } else if (stack.canShift(terms.attributeBrace)) {
    input.acceptToken(terms.attributeBrace, 1)
  } else if (stack.canShift(terms.valueBrace) && !isRawTextElement(getContext(stack))) {
    input.acceptToken(terms.valueBrace, 1)
  }
}

export const tagTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next < 0 || isSpace(next)) return
    if (next === BRACE_OPEN) {
      readTagBrace(input, stack)
      return
    }
    if (stack.canShift(terms.TagName)) {
      const length = lengthWhile(input, isTagNameChar)
      if (!length) return
      const name = readWhile(input, 0, isTagNameChar)
      const isComponent = (next >= UPPERCASE_A && next <= UPPERCASE_Z) || name.includes('.')
      input.acceptToken(isComponent ? terms.ComponentName : terms.TagName, length)
      return
    }
    const previous = peek(input, -1)
    if (
      (previous === COLON && stack.canShift(terms.DirectiveTarget)) ||
      (previous === PIPE && stack.canShift(terms.DirectiveModifier))
    ) {
      const length = lengthWhile(input, (char, offset) => isDirectivePartChar(input, char, offset))
      if (length) {
        input.acceptToken(
          previous === COLON ? terms.DirectiveTarget : terms.DirectiveModifier,
          length,
        )
      }
      return
    }
    if (previous === BRACE_CLOSE && stack.canShift(terms.JoinedValue)) {
      const length = lengthWhile(input, (char, offset) => isUnquotedValueChar(input, char, offset))
      if (length) input.acceptToken(terms.JoinedValue, length)
      return
    }
    if (stack.canShift(terms.UnquotedAttributeValue)) {
      const length = lengthWhile(input, (char, offset) => {
        return isUnquotedValueChar(input, char, offset) || (offset === 0 && char === SLASH)
      })
      if (length) input.acceptToken(terms.UnquotedAttributeValue, length)
      return
    }
    if (stack.canShift(terms.AttributeName)) {
      const name = readWhile(input, 0, isAttributeNameChar)
      if (!name) return
      const colon = name.indexOf(':')
      if (colon > 0 && directiveNames.has(name.slice(0, colon))) {
        input.acceptToken(terms.DirectiveName, colon)
      } else {
        input.acceptToken(terms.AttributeName, name.length)
      }
    }
  },
  { contextual: true },
)

const TEMPLATE = -2

function skipString(input: InputStream, offset: number, quote: number): number {
  for (offset++; ; offset++) {
    const char = peek(input, offset)
    if (char < 0 || char === NEWLINE) return offset
    if (char === quote) return offset + 1
    if (char === BACKSLASH) offset++
  }
}

function skipTemplate(input: InputStream, offset: number, stack: number[]): number {
  for (; ; offset++) {
    const char = peek(input, offset)
    if (char < 0) return offset
    if (char === BACKTICK) return offset + 1
    if (char === BACKSLASH) {
      offset++
    } else if (char === DOLLAR && peek(input, offset + 1) === BRACE_OPEN) {
      stack.push(TEMPLATE)
      return offset + 2
    }
  }
}

function skipRegExp(input: InputStream, offset: number): number {
  let inClass = false
  for (offset++; ; offset++) {
    const char = peek(input, offset)
    if (char < 0 || char === NEWLINE) return offset
    if (char === BACKSLASH) offset++
    else if (char === BRACKET_OPEN) inClass = true
    else if (char === BRACKET_CLOSE) inClass = false
    else if (char === SLASH && !inClass) return offset + 1
  }
}

function skipComment(input: InputStream, offset: number): number {
  if (peek(input, offset + 1) === SLASH) {
    while (peek(input, offset) >= 0 && peek(input, offset) !== NEWLINE) offset++
    return offset
  }
  for (offset += 2; peek(input, offset) >= 0; offset++) {
    if (peek(input, offset) === ASTERISK && peek(input, offset + 1) === SLASH) return offset + 2
  }
  return offset
}

function scanCode(input: InputStream, visit: (char: number, offset: number) => boolean): number {
  const stack: number[] = []
  let last = -1
  for (let offset = 0; ;) {
    const char = peek(input, offset)
    if (char < 0) return -1
    if (stack.length === 0 && visit(char, offset)) return offset
    if (char === DOUBLE_QUOTE || char === SINGLE_QUOTE) {
      offset = skipString(input, offset, char)
    } else if (char === BACKTICK) {
      offset = skipTemplate(input, offset + 1, stack)
    } else if (
      char === SLASH &&
      (peek(input, offset + 1) === SLASH || peek(input, offset + 1) === ASTERISK)
    ) {
      offset = skipComment(input, offset)
      continue
    } else if (char === SLASH && (last < 0 || regexPrefixes.has(last))) {
      offset = skipRegExp(input, offset)
    } else if (char === PAREN_OPEN) {
      stack.push(PAREN_CLOSE)
      offset++
    } else if (char === BRACKET_OPEN) {
      stack.push(BRACKET_CLOSE)
      offset++
    } else if (char === BRACE_OPEN) {
      stack.push(BRACE_CLOSE)
      offset++
    } else if (char === PAREN_CLOSE || char === BRACKET_CLOSE || char === BRACE_CLOSE) {
      const top = stack.at(-1)
      if (top === char) {
        stack.pop()
        offset++
      } else if (top === TEMPLATE && char === BRACE_CLOSE) {
        stack.pop()
        offset = skipTemplate(input, offset + 1, stack)
      } else {
        offset++
      }
    } else {
      offset++
    }
    if (!isSpace(char)) last = char
  }
}

function isRecoveryEnd(char: number): boolean {
  return (
    char < 0 ||
    char === NEWLINE ||
    char === LESS_THAN ||
    char === DOUBLE_QUOTE ||
    char === SINGLE_QUOTE
  )
}

function recoveryEnd(input: InputStream): number {
  let offset = 0
  while (!isRecoveryEnd(peek(input, offset))) offset++
  return offset
}

function trimEnd(input: InputStream, end: number): number {
  while (end > 0 && isSpace(peek(input, end - 1))) end--
  return end
}

function isWordAt(input: InputStream, offset: number, word: string): boolean {
  if (!isSpace(peek(input, offset - 1))) return false
  for (let index = 0; index < word.length; index++) {
    if (peek(input, offset + index) !== word.charCodeAt(index)) return false
  }
  const after = peek(input, offset + word.length)
  return isSpace(after) || after === BRACE_CLOSE
}

function scanUntil(input: InputStream, stops: readonly number[]): number {
  const end = scanCode(input, (char) => stops.includes(char))
  return trimEnd(input, end < 0 ? recoveryEnd(input) : end)
}

function scanSplit(input: InputStream, words: readonly string[], comma: boolean): number {
  let split = -1
  let firstComma = -1
  const end = scanCode(input, (char, offset) => {
    if (char === BRACE_CLOSE) return true
    if (char === COMMA && firstComma < 0) firstComma = offset
    if (words.some((word) => isWordAt(input, offset, word))) split = offset
    return false
  })
  if (end < 0) return trimEnd(input, recoveryEnd(input))
  if (split >= 0) return trimEnd(input, split)
  if (comma && firstComma >= 0) return trimEnd(input, firstComma)
  return trimEnd(input, end)
}

const closeBrace = [BRACE_CLOSE]

export const expressionTokens: ExternalTokenizer = new ExternalTokenizer(
  (input, stack) => {
    const next = input.next
    if (next < 0 || isSpace(next)) return
    let token = -1
    let length = 0
    if (stack.canShift(terms.Expression)) {
      token = terms.Expression
      length = scanUntil(input, closeBrace)
    } else if (stack.canShift(terms.EachExpression)) {
      token = terms.EachExpression
      length = scanSplit(input, ['as'], true)
    } else if (stack.canShift(terms.AwaitExpression)) {
      token = terms.AwaitExpression
      length = scanSplit(input, ['then', 'catch'], false)
    } else if (stack.canShift(terms.KeyExpression)) {
      token = terms.KeyExpression
      length = scanUntil(input, [PAREN_CLOSE, BRACE_CLOSE])
    } else if (stack.canShift(terms.Pattern)) {
      token = terms.Pattern
      length = scanUntil(input, [BRACE_CLOSE, COMMA, PAREN_OPEN])
    } else if (stack.canShift(terms.SnippetSignature)) {
      token = terms.SnippetSignature
      length = scanUntil(input, closeBrace)
    } else if (stack.canShift(terms.Declaration)) {
      token = terms.Declaration
      length = scanUntil(input, closeBrace)
    }
    if (token >= 0 && length > 0) input.acceptToken(token, length)
  },
  { contextual: true },
)
