import { parser as lessParser } from '@lezer-grammars/less'
import type { Input, SyntaxNode, SyntaxNodeRef } from '@lezer/common'
import { parseMixed } from '@lezer/common'
import { parser as cssParser } from '@lezer/css'
import { parser as jsParser } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'
import { parser as scssParser } from '@lezer/sass'

import * as terms from './parser.gen.terms.ts'
import { parser as templateParser } from './parser.gen.ts'

const expressionParser = jsParser.configure({ top: 'SingleExpression', dialect: 'ts jsx' })
const tsParser = jsParser.configure({ dialect: 'ts' })

const scriptTypes = new Set([
  '',
  'module',
  'text/javascript',
  'application/javascript',
  'text/typescript',
])

function readAttribute(element: SyntaxNode | null, input: Input, attributeName: string): string {
  const openTag = element?.firstChild
  if (!openTag) return ''
  for (let attribute = openTag.firstChild; attribute; attribute = attribute.nextSibling) {
    if (attribute.type.id !== terms.Attribute) continue
    const name = attribute.firstChild
    const value = attribute.lastChild
    if (!name || !value || input.read(name.from, name.to) !== attributeName) continue
    const text = input.read(value.from, value.to)
    return value.type.id === terms.AttributeValue ? text.slice(1, -1) : text
  }
  return ''
}

function isOnlyComments(text: string): boolean {
  return text.replaceAll(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '').trim() === ''
}

function nestStyle(element: SyntaxNode | null, input: Input) {
  switch (readAttribute(element, input, 'lang')) {
    case '':
    case 'css':
      return { parser: cssParser }
    case 'scss':
      return { parser: scssParser }
    case 'less':
      return { parser: lessParser }
    default:
      return null
  }
}

function nest(node: SyntaxNodeRef, input: Input) {
  if (node.name === 'Expression') {
    const text = input.read(node.from, node.to)
    return { parser: isOnlyComments(text) ? tsParser : expressionParser }
  }
  switch (node.type.id) {
    case terms.FrontmatterText:
      return { parser: tsParser }
    case terms.ScriptText:
      return scriptTypes.has(readAttribute(node.node.parent, input, 'type'))
        ? { parser: tsParser }
        : null
    case terms.StyleText:
      return nestStyle(node.node.parent, input)
    default:
      return null
  }
}

export const parser: LRParser = templateParser.configure({ wrap: parseMixed(nest) })
