import type { LRParser } from '@lezer/lr'

import { parser } from './parser.gen.ts'

export { parser }

export const tsvParser: LRParser = parser.configure({ dialect: 'tsv' })
