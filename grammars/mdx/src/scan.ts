import {
  APOSTROPHE,
  ASTERISK,
  BACKSLASH,
  BACKTICK,
  BRACE_CLOSE,
  BRACE_OPEN,
  BRACKET_CLOSE,
  BRACKET_OPEN,
  COLON,
  DOLLAR,
  DOT,
  EQUALS,
  GREATER_THAN,
  LESS_THAN,
  NEWLINE,
  PAREN_CLOSE,
  PAREN_OPEN,
  QUOTE,
  SLASH,
} from './unicode.ts'

export interface Piece {
  type: string
  from: number
  to: number
  children: Piece[]
}

export const INVALID = -1
export const INCOMPLETE = -2

const NAME_START = /[$_\p{ID_Start}]/u
const NAME_PART = /[$\p{ID_Continue}-]/u
const SPACE = /\s/
const BLANK = /^\s*$/
const COMMENTS = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g

export function isOnlyComments(text: string): boolean {
  return text.replaceAll(COMMENTS, '').trim() === ''
}

function piece(type: string, from: number, to: number, children: Piece[] = []): Piece {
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
 * Returns the position of the first unmatched closing bracket, or the
 * text length. `stack` holds the brackets, templates, and comments that
 * are still open.
 */
function skipCode(text: string, pos: number, stack: number[]): number {
  while (pos < text.length) {
    const ch = text.charCodeAt(pos)
    const next = text.charCodeAt(pos + 1)
    if (stack.at(-1) === BACKTICK) {
      if (ch === BACKSLASH) pos += 2
      else if (ch === BACKTICK) {
        stack.pop()
        pos++
      } else if (ch === DOLLAR && next === BRACE_OPEN) {
        stack.push(BRACE_OPEN)
        pos += 2
      } else pos++
    } else if ((ch === QUOTE || ch === APOSTROPHE) && !NAME_PART.test(text[pos - 1] ?? '')) {
      pos = skipString(text, pos, ch)
    } else if (ch === BACKTICK) {
      stack.push(BACKTICK)
      pos++
    } else if (ch === SLASH && next === SLASH) {
      const end = text.indexOf('\n', pos)
      pos = end < 0 ? text.length : end
    } else if (ch === SLASH && next === ASTERISK) {
      const end = text.indexOf('*/', pos + 2)
      if (end < 0) {
        stack.push(ASTERISK)
        return text.length
      }
      pos = end + 2
    } else if (ch === BRACE_OPEN || ch === PAREN_OPEN || ch === BRACKET_OPEN) {
      stack.push(ch)
      pos++
    } else if (ch === BRACE_CLOSE || ch === PAREN_CLOSE || ch === BRACKET_CLOSE) {
      if (stack.length === 0) return pos
      stack.pop()
      pos++
    } else pos++
  }
  return text.length
}

export function isBalanced(text: string): boolean {
  const stack: number[] = []
  for (let pos = 0; pos < text.length; pos++) pos = skipCode(text, pos, stack)
  return stack.length === 0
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
  if (allowSpread && text.startsWith('...', spread)) {
    children.push(piece('Spread', spread, spread + 3))
    from = spread + 3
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
    const lineEnd = text.indexOf('\n', end)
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
    pos = end < 0 ? pos + 1 : end
  }
}
