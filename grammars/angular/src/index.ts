import { angularLanguage } from '@codemirror/lang-angular'
import type { LRParser } from '@lezer/lr'

export const parser: LRParser = angularLanguage.parser
