import { parseMixed } from '@lezer/common'
import { parser as javascript } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as qml } from './parser.gen.ts'

const script = javascript.configure({ dialect: 'ts' })

const expression = script.configure({ top: 'SingleExpression' })

export const parser: LRParser = qml.configure({
  wrap: parseMixed((node) => {
    if (node.name === 'DefaultValue') return { parser: expression }
    return node.name === 'ScriptValue' || node.name === 'MethodBody' ? { parser: script } : null
  }),
})
