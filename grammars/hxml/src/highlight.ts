import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const hxmlHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'Flag DefineFlag RunFlag': tags.keyword,
  PropertyName: tags.propertyName,
  'Value Argument Quote': tags.string,
  Include: tags.url,
  '=': tags.definitionOperator,
})
