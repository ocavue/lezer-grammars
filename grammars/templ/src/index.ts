import { parser as css } from '@lezer-grammars/css'
import { parser as go } from '@lezer-grammars/go'
import { parser as javascript } from '@lezer-grammars/javascript'
import { parseMixed } from '@lezer/common'
import type { LRParser } from '@lezer/lr'

import { parser as base } from './parser.gen.ts'

export const parser: LRParser = base.configure({
  wrap: parseMixed((node, input) => {
    switch (node.name) {
      case 'TemplateFileGoExpression':
        return { parser: go }
      case 'ScriptText':
        return input.read(node.from, node.to).includes('{{') ? null : { parser: javascript }
      case 'StyleText':
        return { parser: css }
      default:
        return null
    }
  }),
})
