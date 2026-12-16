import { vueLanguage } from '@codemirror/lang-vue'
import type { LRParser } from '@lezer/lr'

export const parser: LRParser = vueLanguage.parser
