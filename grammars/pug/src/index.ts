import { parseMixed } from '@lezer/common'
import { parser as css } from '@lezer/css'
import { parser as javascript } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as base } from './parser.gen.ts'

const expression = javascript.configure({ top: 'SingleExpression' })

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
      case 'Script':
        return { parser: javascript }
      case 'InlineTag':
        return { parser }
      case 'RawBody': {
        const parent = node.node.parent
        if (parent?.name === 'Code') return { parser: javascript }
        if (parent?.name === 'PlainText') return { parser: content }
        if (parent?.name !== 'Tag') return null
        const tag = input.read(parent.from, node.from)
        if (/\btype\s*=/.test(tag) && !/javascript|module|text\/css/.test(tag)) return null
        if (/[#!]\{/.test(input.read(node.from, node.to))) return { parser: content }
        if (/^script(?=[.#(])/.test(tag)) return { parser: javascript }
        if (/^style(?=[.#(])/.test(tag)) return { parser: css }
        return { parser: content }
      }
    }
    return null
  }),
})

const content: LRParser = parser.configure({ top: 'Content' })
