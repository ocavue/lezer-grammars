import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const taslHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'namespace literal type class': tags.definitionKeyword,
  Namespace: tags.namespace,
  NamespaceURI: tags.url,
  'TypeName Term': tags.typeName,
  'Component/Term Option/Term': tags.propertyName,
  URI: tags.standard(tags.typeName),
  '"::" "->" "<-"': tags.definitionOperator,
  '"*" "?"': tags.operator,
  '{ }': tags.brace,
  '[ ]': tags.squareBracket,
})
