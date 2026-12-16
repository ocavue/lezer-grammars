import type { BlockContext, Element, Line } from '@lezer/markdown'

import { BACKTICK, BACKTICK_TEXT, TILDE } from './unicode.ts'

interface LineDepth {
  depth: number
}

export function lineDepth(line: Line): number {
  return (line as unknown as LineDepth).depth
}

type Mark = Element | [type: string, from: number, to: number]

function isFence(line: Line): number {
  if (line.next !== BACKTICK && line.next !== TILDE) return -1
  let pos = line.pos + 1
  while (pos < line.text.length && line.text.charCodeAt(pos) === line.next) pos++
  if (pos < line.pos + 3) return -1
  if (line.next === BACKTICK && line.text.includes(BACKTICK_TEXT, pos)) return -1
  return pos
}

function addCodeText(marks: Mark[], from: number, to: number) {
  const last = marks.at(-1)
  if (Array.isArray(last) && last[0] === 'CodeText' && last[2] === from) last[2] = to
  else marks.push(['CodeText', from, to])
}

/**
 * Ported from https://code.haverbeke.berlin/lezer/markdown/src/tag/1.8.3/src/markdown.ts#L417-L447
 * with the indentation limit of the closing fence removed.
 */
export function parseFencedCode(cx: BlockContext, line: Line): boolean {
  const fenceEnd = isFence(line)
  if (fenceEnd < 0) return false
  const from = cx.lineStart + line.pos
  const ch = line.next
  const length = fenceEnd - line.pos
  const infoFrom = line.skipSpace(fenceEnd)
  const infoTo = line.text.trimEnd().length
  const marks: Mark[] = [['CodeMark', from, from + length]]
  if (infoFrom < infoTo) {
    marks.push(['CodeInfo', cx.lineStart + infoFrom, cx.lineStart + infoTo])
  }
  for (
    let first = true, empty = true, hasLine = false;
    cx.nextLine() && lineDepth(line) >= cx.depth;
    first = false
  ) {
    let i = line.pos
    while (i < line.text.length && line.text.charCodeAt(i) === ch) i++
    if (i - line.pos >= length && line.skipSpace(i) === line.text.length) {
      marks.push(...line.markers)
      if (empty && hasLine) addCodeText(marks, cx.lineStart - 1, cx.lineStart)
      marks.push(['CodeMark', cx.lineStart + line.pos, cx.lineStart + i])
      cx.nextLine()
      break
    }
    hasLine = true
    if (!first) {
      addCodeText(marks, cx.lineStart - 1, cx.lineStart)
      empty = false
    }
    marks.push(...line.markers)
    const textStart = cx.lineStart + line.basePos
    const textEnd = cx.lineStart + line.text.length
    if (textStart < textEnd) {
      addCodeText(marks, textStart, textEnd)
      empty = false
    }
  }
  const children = marks.map((mark) => (Array.isArray(mark) ? cx.elt(...mark) : mark))
  cx.addElement(cx.elt('FencedCode', from, cx.prevLineEnd(), children))
  return true
}
