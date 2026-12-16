import { StandardSQL } from '@codemirror/lang-sql'
import type { LRParser } from '@lezer/lr'

export const parser: LRParser = StandardSQL.language.parser
