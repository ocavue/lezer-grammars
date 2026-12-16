import type { Element } from '@lezer/markdown'

import {
  APOSTROPHE,
  ASTERISK,
  BACKSLASH,
  BACKTICK,
  BLANK,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  COLON,
  COMMENT_END_TEXT,
  COMMENTS,
  DOLLAR,
  DOT,
  EQUALS,
  GREATER_THAN,
  LESS_THAN,
  NAME_PART,
  NAME_START,
  NEWLINE,
  NEWLINE_TEXT,
  PAREN_CLOSE,
  PAREN_OPEN,
  QUOTE,
  SLASH,
  SPACE,
  SPREAD_TEXT,
  TAG_PART,
} from './unicode.ts'

export interface Piece {
  type: string
  from: number
  to: number
  children: Piece[]
  element?: Element
}

export const INVALID = -1
export const INCOMPLETE = -2
export const DONE = 0

export function isOnlyComments(text: string): boolean {
  return text.replaceAll(COMMENTS, '').trim() === ''
}

export function piece(type: string, from: number, to: number, children: Piece[] = []): Piece {
  return { type, from, to, children }
}

function skipSpace(text: string, pos: number): number {
  while (pos < text.length && SPACE.test(text[pos])) pos++
  return pos
}

function skipString(text: string, pos: number, quote: number): number {
  for (let i = pos + 1; i < text.length; i++) {
    const ch = text.charCodeAt(i)
    if (ch === quote) return i + 1
    if (ch === NEWLINE) break
    if (ch === BACKSLASH) i++
  }
  return pos + 1
}

/**
 * Steps over one token of JavaScript. Returns the next position, or -1 at
 * a closing bracket that `stack` does not hold. `stack` holds the open
 * brackets, template literals, and block comments.
 */
function stepCode(text: string, pos: number, stack: number[]): number {
  const ch = text.charCodeAt(pos)
  const next = text.charCodeAt(pos + 1)
  const top = stack.at(-1)
  if (top === ASTERISK) {
    const end = text.indexOf(COMMENT_END_TEXT, pos)
    if (end < 0) return text.length
    stack.pop()
    return end + 2
  }
  if (top === BACKTICK) {
    if (ch === BACKSLASH) return pos + 2
    if (ch === BACKTICK) stack.pop()
    else if (ch === DOLLAR && next === BRACE_OPEN) {
      stack.push(BRACE_OPEN)
      return pos + 2
    }
    return pos + 1
  }
  if ((ch === QUOTE || ch === APOSTROPHE) && !NAME_PART.test(text[pos - 1] ?? '')) {
    return skipString(text, pos, ch)
  }
  if (ch === SLASH && next === SLASH) {
    const end = text.indexOf(NEWLINE_TEXT, pos)
    return end < 0 ? text.length : end
  }
  if (ch === SLASH && next === ASTERISK) {
    stack.push(ASTERISK)
    return pos + 2
  }
  if (ch === BACKTICK || ch === BRACE_OPEN || ch === PAREN_OPEN || ch === BRACKET_OPEN) {
    stack.push(ch)
  } else if (ch === BRACE_CLOSE || ch === PAREN_CLOSE || ch === BRACKET_CLOSE) {
    if (stack.length === 0) return -1
    stack.pop()
  }
  return pos + 1
}

/**
 * Returns the position of the first unmatched closing bracket, or the text length.
 */
function skipCode(text: string, pos: number, stack: number[]): number {
  while (pos < text.length) {
    const next = stepCode(text, pos, stack)
    if (next < 0) return pos
    pos = next
  }
  return text.length
}

/**
 * Updates `stack` with one more line of code.
 */
export function trackCode(text: string, stack: number[]): void {
  for (let pos = 0; pos < text.length;) {
    const next = stepCode(text, pos, stack)
    pos = next < 0 ? pos + 1 : next
  }
}

export interface FlowState {
  stack: number[]
  tag: boolean
  quote: number
}

/**
 * Follows one more line of tags and expressions. Returns `DONE` when they
 * end, `INCOMPLETE`, or `INVALID`.
 */
export function trackFlow(text: string, state: FlowState): number {
  for (let pos = 0; pos < text.length;) {
    const ch = text.charCodeAt(pos)
    if (state.stack.length > 0) {
      const next = stepCode(text, pos, state.stack)
      pos = next < 0 ? pos + 1 : next
    } else if (state.quote) {
      const end = text.indexOf(String.fromCharCode(state.quote), pos)
      if (end < 0) return INCOMPLETE
      state.quote = 0
      pos = end + 1
    } else if (state.tag) {
      if (ch === QUOTE || ch === APOSTROPHE) state.quote = ch
      else if (ch === BRACE_OPEN) state.stack.push(ch)
      else if (ch === GREATER_THAN) state.tag = false
      else if (!TAG_PART.test(text[pos])) return INVALID
      pos++
    } else if (ch === LESS_THAN) {
      state.tag = true
      pos++
    } else if (ch === BRACE_OPEN) {
      state.stack.push(ch)
      pos++
    } else if (SPACE.test(text[pos])) pos++
    else return DONE
  }
  return state.stack.length > 0 || state.tag || state.quote ? INCOMPLETE : DONE
}

/**
 * Scans `{…}` at `pos` and returns its end, or `INCOMPLETE`.
 */
export function scanExpression(
  text: string,
  pos: number,
  pieces: Piece[],
  allowSpread: boolean,
): number {
  let end = pos + 1
  while (true) {
    end = skipCode(text, end, [])
    if (end >= text.length) return INCOMPLETE
    if (text.charCodeAt(end) === BRACE_CLOSE) break
    end++
  }
  const children = [piece('ExpressionMark', pos, pos + 1)]
  let from = pos + 1
  const spread = skipSpace(text, from)
  if (allowSpread && text.startsWith(SPREAD_TEXT, spread)) {
    children.push(piece('Spread', spread, spread + SPREAD_TEXT.length))
    from = spread + SPREAD_TEXT.length
  }
  if (!BLANK.test(text.slice(from, end))) children.push(piece('ExpressionContent', from, end))
  children.push(piece('ExpressionMark', end, end + 1))
  pieces.push(piece('Expression', pos, end + 1, children))
  return end + 1
}

function scanName(text: string, pos: number, separators: readonly number[]): number {
  if (!NAME_START.test(text[pos] ?? '')) return pos
  let end = pos + 1
  while (true) {
    while (end < text.length && NAME_PART.test(text[end])) end++
    const ch = text.charCodeAt(end)
    if (!separators.includes(ch) || !NAME_START.test(text[end + 1] ?? '')) return end
    end += 2
  }
}

function scanAttributeValue(text: string, pos: number, pieces: Piece[]): number {
  const quote = text.charCodeAt(pos)
  if (quote === BRACE_OPEN) return scanExpression(text, pos, pieces, false)
  if (quote !== QUOTE && quote !== APOSTROPHE) return pos >= text.length ? INCOMPLETE : INVALID
  const end = text.indexOf(text[pos], pos + 1)
  if (end < 0) return INCOMPLETE
  pieces.push(piece('JSXAttributeValue', pos, end + 1))
  return end + 1
}

function scanAttribute(text: string, pos: number, pieces: Piece[]): number {
  if (text.charCodeAt(pos) === BRACE_OPEN) return scanExpression(text, pos, pieces, true)
  const nameEnd = scanName(text, pos, [COLON])
  if (nameEnd === pos) return INVALID
  const children = [piece('JSXAttributeName', pos, nameEnd)]
  let end = nameEnd
  const equals = skipSpace(text, nameEnd)
  if (text.charCodeAt(equals) === EQUALS) {
    children.push(piece('JSXEquals', equals, equals + 1))
    end = scanAttributeValue(text, skipSpace(text, equals + 1), children)
    if (end < 0) return end
  }
  pieces.push(piece('JSXAttribute', pos, end, children))
  return end
}

/**
 * Scans a tag at `pos` (a `<`) and returns its end, `INVALID`, or `INCOMPLETE`.
 */
export function scanTag(text: string, pos: number, pieces: Piece[]): number {
  const isClose = text.charCodeAt(pos + 1) === SLASH
  const children = [
    piece(isClose ? 'JSXStartCloseTag' : 'JSXStartTag', pos, pos + (isClose ? 2 : 1)),
  ]
  let end = pos + (isClose ? 2 : 1)
  if (end >= text.length) return INCOMPLETE
  if (text.charCodeAt(end) !== GREATER_THAN) {
    const nameEnd = scanName(text, end, [DOT, COLON])
    if (nameEnd === end) return INVALID
    children.push(piece('JSXTagName', end, nameEnd))
    end = nameEnd
    while (true) {
      const next = skipSpace(text, end)
      if (next >= text.length) return INCOMPLETE
      const ch = text.charCodeAt(next)
      if (ch === GREATER_THAN || ch === SLASH || isClose) break
      if (next === end) return INVALID
      end = scanAttribute(text, next, children)
      if (end < 0) return end
    }
    end = skipSpace(text, end)
  }
  let type = isClose ? 'JSXCloseTag' : 'JSXOpenTag'
  if (!isClose && text.charCodeAt(end) === SLASH) {
    const close = skipSpace(text, end + 1)
    if (close >= text.length) return INCOMPLETE
    if (text.charCodeAt(close) !== GREATER_THAN) return INVALID
    children.push(piece('JSXSelfCloseEndTag', end, close + 1))
    type = 'JSXSelfClosingTag'
    end = close + 1
  } else if (text.charCodeAt(end) === GREATER_THAN) {
    children.push(piece('JSXEndTag', end, end + 1))
    end++
  } else return INVALID
  pieces.push(piece(type, pos, end, children))
  return end
}

/**
 * Scans a line of tags and expressions. Returns the end of the last one,
 * `INVALID` when other text follows, or `INCOMPLETE`.
 */
export function scanFlow(text: string, pieces: Piece[]): number {
  let end = 0
  while (true) {
    const pos = skipSpace(text, end)
    const lineEnd = text.indexOf(NEWLINE_TEXT, end)
    if (pos >= text.length || (lineEnd >= 0 && lineEnd < pos)) return end
    const ch = text.charCodeAt(pos)
    if (ch === LESS_THAN) end = scanTag(text, pos, pieces)
    else if (ch === BRACE_OPEN) end = scanExpression(text, pos, pieces, false)
    else return INVALID
    if (end < 0) return end
  }
}

/**
 * Collects the tags and expressions after the last piece.
 */
export function scanText(text: string, pieces: Piece[]): void {
  let pos = pieces.at(-1)?.to ?? 0
  while (pos < text.length) {
    const ch = text.charCodeAt(pos)
    let end = INVALID
    if (ch === LESS_THAN) end = scanTag(text, pos, pieces)
    else if (ch === BRACE_OPEN) end = scanExpression(text, pos, pieces, false)
    if (end === INCOMPLETE) return
    pos = end < 0 ? pos + 1 : end
  }
}
