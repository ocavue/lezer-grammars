import { parseMixed } from '@lezer/common'
import { parser as css } from '@lezer/css'
import { parser as javascript } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as marko } from './parser.gen.ts'

const script = javascript.configure({ dialect: 'ts' })
const expression = script.configure({ top: 'SingleExpression' })
export const parser: LRParser = marko.configure({
  wrap: parseMixed((node) => {
    switch (node.name) {
      case 'Arguments':
      case 'Expression':
      case 'Value':
        return { parser: expression }
      case 'Script':
      case 'Declaration':
      case 'ScriptText':
      case 'MethodBody':
        return { parser: script }
      case 'Styles':
      case 'StyleText':
        return { parser: css }
      default:
        return null
    }
  }),
})
