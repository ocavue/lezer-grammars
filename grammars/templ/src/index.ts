import { parser as css } from '@lezer-grammars/css'
import { parser as go } from '@lezer-grammars/go'
import { parser as javascript } from '@lezer-grammars/javascript'
import { parseMixed, type Input, type SyntaxNodeRef } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import { parser as base } from './parser.gen.ts'

const json = javascript.configure({ top: 'SingleExpression' })

function scriptParser(node: SyntaxNodeRef, input: Input): LRParser | null {
  if (input.read(node.from, node.to).includes('{{')) return null
  for (const attr of node.node.parent?.getChildren('Attribute') ?? []) {
    const key = attr.getChild('AttributeName')
    if (!key || input.read(key.from, key.to).toLowerCase() !== 'type') continue
    const value = attr.getChild('AttributeValue')
    if (!value) return null
    const type = input
      .read(value.from, value.to)
      .replaceAll(/^["']|["']$/g, '')
      .split(';')[0]
      .trim()
      .toLowerCase()
    if (type === 'application/json' || type.endsWith('+json')) return json
    if (type && type !== 'module' && !type.endsWith('/javascript') && !type.endsWith('/ecmascript'))
      return null
  }
  return javascript
}

export const parser: LRParser = base.configure({
  wrap: parseMixed((node, input) => {
    switch (node.name) {
      case 'TemplateFileGoExpression':
        return { parser: go }
      case 'ScriptText': {
        const nested = scriptParser(node, input)
        return nested ? { parser: nested } : null
      }
      case 'StyleText':
        return { parser: css }
      default:
        return null
    }
  }),
})
