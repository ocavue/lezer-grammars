import { parser as markdown } from '@lezer-grammars/markdown'
import { parser as yaml } from '@lezer-grammars/yaml'
import { parseMixed } from '@lezer/common'
import { tags } from '@lezer/highlight'
import { parser as js } from '@lezer/javascript'
import { GFM, InlineContext, parseCode } from '@lezer/markdown'
import type { BlockContext, Element, Line, MarkdownConfig, MarkdownParser } from '@lezer/markdown'

import { BRACE, COLON, OPEN, CLOSE } from './unicode.ts'

type Context = BlockContext | InlineContext
const expression = js.configure({ top: 'SingleExpression' })

function props(cx: Context, text: string, offset: number, start: number): Element | null {
  if (text[start] !== '{' || text[start + 1] === '{') return null
  const children = [cx.elt('PropMark', offset + start, offset + start + 1)]
  const attribute = /[ \t]+|[.#][\w-]+|:?[a-z_][\w:.-]*|=|[^\s{}"'=]+/iy
  const attributeValue = /[ \t]+|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|[^\s{}"']+/y
  let pos = start + 1
  let value = false
  let bound = false
  while (pos < text.length && text[pos] !== '}') {
    const token = value ? attributeValue : attribute
    token.lastIndex = pos
    const word = token.exec(text)?.[0]
    if (!word) return null
    const from = offset + pos
    pos += word.length
    const to = offset + pos
    if (!word.trim()) continue
    if (value) {
      const quoted = word.startsWith('"') || word.startsWith("'")
      const nested =
        bound && quoted && word.length > 2 ? [cx.elt('Expression', from + 1, to - 1)] : []
      children.push(cx.elt('AttributeValue', from, to, nested))
      value = false
    } else if (word === '=') {
      children.push(cx.elt('Equals', from, to))
      value = true
    } else {
      bound = word.startsWith(':')
      children.push(cx.elt('AttributeName', from, to))
    }
  }
  if (text[pos] !== '}') return null
  children.push(cx.elt('PropMark', offset + pos, offset + pos + 1))
  return cx.elt('Attributes', offset + start, offset + pos + 1, children)
}

function componentName(cx: Context, from: number, length: number, to: number) {
  return [cx.elt('ComponentMark', from, from + length), cx.elt('ComponentName', from + length, to)]
}

function inline(cx: InlineContext, next: number, pos: number): number {
  const i = pos - cx.offset
  if (next === COLON) {
    if (i && /[\w:]/.test(cx.text[i - 1])) return -1
    const match = /:[a-z][\w-]*/iy
    match.lastIndex = i
    if (!match.test(cx.text)) return -1
    const end = cx.offset + match.lastIndex
    if (cx.char(end) === COLON) return -1
    if (cx.char(end) === OPEN)
      return cx.addDelimiter(InlineContext.linkStart, pos, end + 1, true, false)
    const children = componentName(cx, pos, 1, end)
    const attrs = props(cx, cx.text, cx.offset, match.lastIndex)
    if (attrs) children.push(attrs)
    return cx.addElement(cx.elt('InlineComponent', pos, attrs?.to ?? end, children))
  }
  if (next === CLOSE) {
    const index = cx.findOpeningDelimiter(InlineContext.linkStart)
    if (
      index === null ||
      (cx.text.includes('![') && (cx.findOpeningDelimiter(InlineContext.imageStart) ?? -1) > index)
    )
      return -1
    const open = cx.getDelimiterAt(index)
    if (!open) return -1
    const component = cx.char(open.from) === COLON
    const attrs = props(cx, cx.text, cx.offset, i + 1)
    if (!component && !attrs) return -1
    const children = component ? componentName(cx, open.from, 1, open.to - 1) : []
    children.push(
      cx.elt('LabelMark', open.to - 1, open.to),
      ...cx.takeContent(index + 1),
      cx.elt('LabelMark', pos, pos + 1),
    )
    cx.takeContent(index)
    if (attrs) children.push(attrs)
    return cx.addElement(
      cx.elt(component ? 'InlineComponent' : 'Span', open.from, attrs?.to ?? pos + 1, children),
    )
  }
  if (next === BRACE) {
    if (cx.char(pos + 1) === BRACE) {
      const match = /\{\{[^{}\n]+\}\}/y
      match.lastIndex = i
      if (!match.test(cx.text)) return -1
      const end = match.lastIndex + cx.offset
      return cx.addElement(
        cx.elt('Binding', pos, end, [
          cx.elt('BindingMark', pos, pos + 2),
          cx.elt('Expression', pos + 2, end - 2),
          cx.elt('BindingMark', end - 2, end),
        ]),
      )
    }
    if (i && /[)\]*_`~]/.test(cx.text[i - 1])) {
      const attrs = props(cx, cx.text, cx.offset, i)
      if (attrs) return cx.addElement(attrs)
    }
  }
  return -1
}

const codeIndent = 4
const closing = new WeakMap<BlockContext, number>()
const header = /^(:{2,}|#)([a-z][\w-]*)(?:\[(.*?)\])?(?=\{|\s*$)/i
const close = /^:{2,}\s*$/
const divider = /^---\s*$/

interface RangedContext {
  ranges: readonly { from: number }[]
}

function metadata(cx: BlockContext, line: Line) {
  const from = cx.lineStart + line.pos
  const children = [cx.elt('MetaMark', from, from + 3)]
  const start = cx.lineStart + line.text.length + 1
  while (cx.nextLine() && !divider.test(line.text.slice(line.pos))) {}
  const end = cx.lineStart
  if (end > start) children.push(cx.elt('YAML', start, end))
  const to = end + line.text.length
  if (end < to) {
    children.push(cx.elt('MetaMark', end + line.pos, end + line.pos + 3))
    cx.nextLine()
  }
  cx.addElement(cx.elt('FrontMatter', from, to, children))
}

function block(cx: BlockContext, line: Line): boolean {
  const text = line.text.slice(line.pos)
  const from = cx.lineStart + line.pos
  if (
    from === (cx as unknown as RangedContext).ranges[0].from &&
    divider.test(text) &&
    /^\s*[\w.-]+\s*:/.test(cx.peekLine())
  ) {
    metadata(cx, line)
    return true
  }
  if (text.startsWith(':') && !text.startsWith('::')) {
    const parts = cx.parser.parseInline(text, from)
    const first = parts[0]
    if (
      parts.length === 1 &&
      first.from === from &&
      first.to === from + text.trimEnd().length &&
      cx.parser.nodeSet.types[first.type].name === 'InlineComponent' &&
      !cx.peekLine().trim()
    ) {
      cx.addElement(cx.elt('BlockComponent', from, first.to, parts))
      cx.nextLine()
      return true
    }
  }
  const inside = cx.parentType().name === 'BlockComponent'
  if (inside && close.test(text)) {
    cx.addElement(cx.elt('ComponentMark', from, from + text.trimEnd().length))
    closing.set(cx, cx.depth)
    cx.nextLine()
    closing.delete(cx)
    return true
  }
  const match = header.exec(text)
  if (!match) return false
  const slot = match[1] === '#'
  if (slot && !inside) return false
  const length = match[1].length
  const end = from + length + match[2].length
  const children = componentName(cx, from, length, end)
  if (match[3] !== undefined) {
    children.push(
      cx.elt('LabelMark', end, end + 1),
      ...cx.parser.parseInline(match[3], end + 1),
      cx.elt('LabelMark', from + match[0].length - 1, from + match[0].length),
    )
  }
  const attrs = props(cx, text, from, match[0].length)
  if (attrs) children.push(attrs)
  if (!slot) {
    const indent = line.indent - line.baseIndent
    cx.startComposite('BlockComponent', line.pos, (cx.depth + 1) * codeIndent + indent)
  }
  cx.addElement(
    cx.elt(slot ? 'Slot' : 'ComponentHeader', from, from + text.trimEnd().length, children),
  )
  if (cx.nextLine() && !slot && divider.test(line.text.slice(line.pos))) metadata(cx, line)
  return true
}

const config: MarkdownConfig = {
  defineNodes: [
    {
      name: 'BlockComponent',
      block: true,
      composite(cx, line, context) {
        if (closing.get(cx) === Math.floor(context / codeIndent)) return false
        const indent = context % codeIndent
        if (indent) line.moveBaseColumn(Math.min(line.indent, line.baseIndent + indent))
        return true
      },
    },
    { name: 'Slot', block: true },
    { name: 'ComponentHeader', block: true },
    { name: 'FrontMatter', block: true },
    'YAML',
    'Expression',
    'Span',
    'InlineComponent',
    'Attributes',
    'Binding',
    { name: 'ComponentName', style: tags.tagName },
    { name: 'ComponentMark', style: tags.processingInstruction },
    { name: 'PropMark', style: tags.brace },
    { name: 'LabelMark', style: tags.squareBracket },
    { name: 'BindingMark', style: tags.brace },
    { name: 'MetaMark', style: tags.meta },
    { name: 'AttributeName', style: tags.attributeName },
    { name: 'AttributeValue', style: tags.string },
    { name: 'Equals', style: tags.definitionOperator },
  ],
  parseBlock: [
    {
      name: 'MDC',
      before: 'HorizontalRule',
      parse: block,
      endLeaf(cx, line) {
        const text = line.text.slice(line.pos)
        if (text.startsWith('::') && header.test(text)) return true
        if (!close.test(text) && !(text.startsWith('#') && header.test(text))) return false
        for (let depth = cx.depth - 1; depth > 0; depth--) {
          if (cx.parentType(depth).name === 'BlockComponent') return true
        }
        return false
      },
    },
  ],
  parseInline: [{ name: 'MDC', before: 'LinkEnd', parse: inline }],
  wrap: parseMixed((node) => {
    return node.name === 'YAML'
      ? { parser: yaml }
      : node.name === 'Expression'
        ? { parser: expression }
        : null
  }),
}

export const parser: MarkdownParser = markdown.configure([
  GFM,
  config,
  parseCode({
    codeParser(info) {
      switch (info.split(/\s/)[0]) {
        case 'js':
        case 'javascript':
          return js
        case 'yaml':
        case 'yml':
          return yaml
        default:
          return null
      }
    },
  }),
])
