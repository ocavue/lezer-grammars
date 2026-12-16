import type { Input, Parser, SyntaxNode, SyntaxNodeRef } from '@lezer/common'
import { parseMixed } from '@lezer/common'
import { parser as htmlParser } from '@lezer/html'
import { parser as jsonParser } from '@lezer/json'
import type { LRParser } from '@lezer/lr'
import { parser as xmlParser } from '@lezer/xml'

import * as terms from './parser.gen.terms.ts'
import { parser as messageParser } from './parser.gen.ts'

function readHeader(message: SyntaxNode, input: Input, wanted: string): string {
  for (let header = message.firstChild; header; header = header.nextSibling) {
    if (header.type.id !== terms.Header) continue
    const name = header.getChild(terms.HeaderName)
    const value = header.getChild(terms.HeaderValue)
    if (!name || !value || input.read(name.from, name.to).toLowerCase() !== wanted) {
      continue
    }
    return input.read(value.from, value.to).split(';')[0].trim().toLowerCase()
  }
  return ''
}

function pickParser(message: SyntaxNode, input: Input, first: string): Parser | null {
  if (readHeader(message, input, 'x-request-type') === 'graphql') return null
  const contentType = readHeader(message, input, 'content-type')
  if (contentType === 'text/html') return htmlParser
  if (/[/+]xml$/.test(contentType)) return xmlParser
  if (/[/+]json$/.test(contentType)) return first === '<' ? null : jsonParser
  if (contentType !== '' && !contentType.startsWith('{{')) return null
  return first === '{' || first === '[' ? jsonParser : null
}

function nest(node: SyntaxNodeRef, input: Input) {
  if (node.type.id !== terms.Body) return null
  const message = node.node.parent
  if (!message) return null
  const parser = pickParser(message, input, input.read(node.from, node.from + 1).trim())
  return parser ? { parser } : null
}

export const parser: LRParser = messageParser.configure({ wrap: parseMixed(nest) })
