import type { LRParser } from '@lezer/lr'
import { parser as scssParser } from '@lezer/sass'

export const parser: LRParser = /* @__PURE__ */ scssParser.configure({ dialect: 'indented' })
