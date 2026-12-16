// Copied from https://code.haverbeke.berlin/codemirror/lang-vue/src/commit/50efb40d5a538b9397953b4eb51d94d984ab9efa/src/vue.ts#L14-L24

import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const vueHighlighting: NodePropSource = styleTags({
  Text: tags.content,
  Is: tags.definitionOperator,
  AttributeName: tags.attributeName,
  VueAttributeName: tags.keyword,
  Identifier: tags.variableName,
  'AttributeValue ScriptAttributeValue': tags.attributeValue,
  Entity: tags.character,
  '{{ }}': tags.brace,
  '@ :': tags.punctuation,
})
