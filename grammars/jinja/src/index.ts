import { jinjaLanguage } from '@codemirror/lang-jinja'
import type { LRParser } from '@lezer/lr'

export const parser: LRParser = jinjaLanguage.parser
