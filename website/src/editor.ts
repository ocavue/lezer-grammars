import type { Parser, Tree } from '@lezer/common'
import { highlightTree, tagHighlighter, tags } from '@lezer/highlight'

import { element } from './element'
import { classes as css, sizeLayers } from './styles'

const highlighter = tagHighlighter([
  { tag: [tags.keyword, tags.operator, tags.heading], class: css('purple') },
  { tag: [tags.string, tags.url, tags.inserted], class: css('green') },
  { tag: [tags.number, tags.atom, tags.bool, tags.literal, tags.deleted], class: css('red') },
  { tag: [tags.propertyName, tags.variableName, tags.link, tags.tagName], class: css('blue') },
  {
    tag: [tags.typeName, tags.className, tags.attributeName, tags.regexp, tags.meta],
    class: css('amber'),
  },
  { tag: tags.comment, class: css('comment') },
])

export const code = element<HTMLTextAreaElement>('code')
const highlight = element('highlight')
const lines = element('lines')

const maxLength = 20_000
const maxLines = 1000
let starts: number[] = []
let tree: Tree | undefined
let notice = ''
let timer: number

function syncScroll() {
  highlight.scrollTop = code.scrollTop
  highlight.scrollLeft = code.scrollLeft
  lines.scrollTop = code.scrollTop
}

function position() {
  const offset = code.selectionDirection === 'backward' ? code.selectionStart : code.selectionEnd
  const line = starts.findLastIndex((start) => start <= offset)
  const path = element('path')
  const names = []
  for (
    let node = tree?.resolveInner(offset, offset === 0 ? 1 : -1);
    node;
    node = node.parent ?? undefined
  ) {
    names.push(node.name)
  }
  element('leaf').textContent = names.shift() ?? ''
  element('parents').textContent = names.length > 0 ? names.reverse().join(' › ') + ' › ' : ''
  path.scrollLeft = path.scrollWidth
  element('position').textContent =
    line < 0 ? '' : `Ln ${line + 1}, Col ${offset - starts[line] + 1}`
}

function highlightCode(parser: Parser, text: string) {
  const fragment = document.createDocumentFragment()
  let offset = 0
  const parsed = parser.parse(text)
  highlightTree(parsed, highlighter, (from, to, classes) => {
    const span = document.createElement('span')
    span.className = classes
    span.textContent = text.slice(from, to)
    fragment.append(text.slice(offset, from), span)
    offset = to
  })
  fragment.append(text.slice(offset) + '\n')
  highlight.replaceChildren(fragment)
  return parsed
}

function indexLines(text: string) {
  const offsets = [0]
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\n') offsets.push(i + 1)
    if (offsets.length > maxLines) return []
  }
  return offsets
}

export function render(parser: Parser | undefined, loading: boolean) {
  const text = code.value
  const next = text.length > maxLength ? [] : indexLines(text)
  if (starts.length !== next.length) lines.textContent = next.map((_, i) => i + 1).join('\n')
  starts = next
  tree = undefined
  if (starts.length === 0) notice = 'Large file · Plain text'
  else if (!parser) notice = loading ? 'Loading…' : 'Parser unavailable'
  else {
    try {
      tree = highlightCode(parser, text)
      notice = 'Live highlighting'
    } catch {
      notice = 'Highlighting unavailable'
    }
  }
  if (!tree) highlight.replaceChildren()
  code.className = tree ? css('textarea') : css('textarea', 'plain')
  syncScroll()
  position()
  status()
}

export function status(message?: string) {
  clearTimeout(timer)
  element('live').hidden = !tree || !!message
  const label = element('message')
  const next = message ?? notice
  if (label.textContent !== next) label.textContent = next
  if (message) timer = window.setTimeout(() => status(), 2000)
}

new ResizeObserver(() => {
  sizeLayers(code, highlight, lines)
  syncScroll()
}).observe(code)
code.onscroll = syncScroll
code.addEventListener('selectionchange', position)
