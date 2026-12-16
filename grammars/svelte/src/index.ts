import type { Input, SyntaxNode, SyntaxNodeRef } from '@lezer/common'
import { parseMixed } from '@lezer/common'
import { parser as cssParser } from '@lezer/css'
import { parser as jsParser } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import * as terms from './parser.gen.terms.ts'
import { parser as templateParser } from './parser.gen.ts'

const expressionParser = jsParser.configure({ top: 'SingleExpression', dialect: 'ts' })
const signatureParser = jsParser.configure({ top: 'SingleClassItem', dialect: 'ts' })
const tsParser = jsParser.configure({ dialect: 'ts' })

function readLang(element: SyntaxNode | null, input: Input): string {
  const openTag = element?.firstChild
  if (!openTag) return ''
  for (let attribute = openTag.firstChild; attribute; attribute = attribute.nextSibling) {
    if (attribute.type.id !== terms.Attribute) continue
    const name = attribute.firstChild
    const value = attribute.lastChild
    if (!name || !value || input.read(name.from, name.to) !== 'lang') continue
    const text = input.read(value.from, value.to)
    return value.type.id === terms.AttributeValue ? text.slice(1, -1) : text
  }
  return ''
}

function isTypeScript(element: SyntaxNode | null, input: Input): boolean {
  for (let sibling = element?.parent?.firstChild; sibling; sibling = sibling.nextSibling) {
    if (sibling.type.id !== terms.Element || sibling.firstChild?.type.id !== terms.OpenScriptTag) {
      continue
    }
    const lang = readLang(sibling, input)
    if (lang === 'ts' || lang === 'typescript') return true
  }
  return false
}

function nest(node: SyntaxNodeRef, input: Input) {
  if (node.name === 'Expression') return { parser: expressionParser }
  switch (node.type.id) {
    case terms.Pattern:
      return { parser: expressionParser }
    case terms.SnippetSignature:
      return { parser: signatureParser }
    case terms.Declaration:
      return { parser: tsParser }
    case terms.ScriptText:
      return { parser: isTypeScript(node.node.parent, input) ? tsParser : jsParser }
    case terms.StyleText: {
      const lang = readLang(node.node.parent, input)
      return lang === '' || lang === 'css' ? { parser: cssParser } : null
    }
    default:
      return null
  }
}

export const parser: LRParser = templateParser.configure({ wrap: parseMixed(nest) })
