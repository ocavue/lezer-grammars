import { parseMixed } from '@lezer/common'
import { parser as javascript } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as qml } from './parser.gen.ts'

const script = javascript.configure({ dialect: 'ts' })

export const parser: LRParser = qml.configure({
  wrap: parseMixed((node) => {
    return node.name === 'ScriptValue' || node.name === 'MethodBody' ? { parser: script } : null
  }),
})
