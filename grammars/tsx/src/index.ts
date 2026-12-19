import { parser as javascriptParser } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

export const parser: LRParser = /* @__PURE__ */ javascriptParser.configure({ dialect: 'jsx ts' })
