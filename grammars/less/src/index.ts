import { lessLanguage } from '@codemirror/lang-less'
import type { LRParser } from '@lezer/lr'

export const parser: LRParser = lessLanguage.parser
