import type { Input, SyntaxNode } from '@lezer/common'
import { parseMixed } from '@lezer/common'
import { parser as css } from '@lezer/css'
import { parser as javascript } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as base } from './parser.gen.ts'

const expression = javascript.configure({ top: 'SingleExpression' })

function bodyParser(tag: SyntaxNode, input: Input) {
  const name = tag.getChild('TagName')
  if (!name) return content
  const language = input.read(name.from, name.to)
  if (language !== 'script' && language !== 'style') return content
  for (const attributes of tag.getChildren('Attributes')) {
    for (const attr of attributes.getChildren('Attribute')) {
      const key = attr.getChild('AttributeName')
      if (!key || !/^(?:type|"type"|'type')$/i.test(input.read(key.from, key.to))) continue
      const assign = attr.getChild('Assign')
      if (!assign) return null
      const value = input.read(assign.to, attr.to).trim().toLowerCase()
      const literal = /^(['"])(.*?)\1$/.exec(value)
      if (!literal) return null
      const type = literal[2].split(';')[0].trim()
      if (
        type &&
        !(language === 'style'
          ? type === 'text/css'
          : /^(?:module|(?:application|text)\/(?:java|ecma)script)$/.test(type))
      )
        return null
    }
  }
  return language === 'style' ? css : javascript
}

export const parser: LRParser = base.configure({
  wrap: parseMixed((node, input) => {
    switch (node.name) {
      case 'ArgumentText': {
        const args = input.read(node.from, node.to)
        if (!args.trim() || args.includes('...') || /^\s*[\w-]+\s*!?=(?!=|>)/.test(args))
          return null
        return { parser: expression }
      }
      case 'Expression':
      case 'Value':
      case 'Test':
        return { parser: expression }
      case 'ScriptBlock': {
        const overlay = []
        for (let child = node.node.firstChild; child; child = child.nextSibling) {
          if (
            child.from < child.to &&
            (child.name === 'ScriptStart' ||
              child.name === 'ScriptBranch' ||
              child.name === 'ScriptEnd')
          ) {
            const newline = child.to < node.to && /[\r\n]/.test(input.read(child.to, child.to + 1))
            overlay.push({ from: child.from, to: child.to + Number(newline) })
          }
        }
        return overlay.length > 0 ? { parser: javascript, overlay } : null
      }
      case 'Script':
        return { parser: javascript }
      case 'InlineTag':
        return { parser }
      case 'RawBody': {
        const parent = node.node.parent
        if (parent?.name === 'Code') return { parser: javascript }
        if (parent?.name === 'PlainText') return { parser: content }
        if (parent?.name !== 'Tag') return null
        const embedded = bodyParser(parent, input)
        if (!embedded) return null
        if (embedded !== content && /[#!]\{|#\[/.test(input.read(node.from, node.to)))
          return { parser: content }
        return { parser: embedded }
      }
    }
    return null
  }),
})

const content: LRParser = parser.configure({ top: 'Content' })
