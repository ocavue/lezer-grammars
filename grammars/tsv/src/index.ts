import { parser as csvParser } from '@lezer-grammars/csv'
import type { LRParser } from '@lezer/lr'

export const parser: LRParser = /* @__PURE__ */ csvParser.configure({ dialect: 'tsv' })
