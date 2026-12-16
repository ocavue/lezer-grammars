// Copied from https://code.haverbeke.berlin/codemirror/lang-vue/src/tag/0.1.3/src/vue.ts#L14-L24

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
