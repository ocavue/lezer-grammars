import { liquidLanguage } from '@codemirror/lang-liquid'
import type { LRParser } from '@lezer/lr'

export const parser: LRParser = liquidLanguage.parser
