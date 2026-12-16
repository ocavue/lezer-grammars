import { wastLanguage } from '@codemirror/lang-wast'
import type { LRParser } from '@lezer/lr'

export const parser: LRParser = wastLanguage.parser
