import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const gdresourceHighlighting: NodePropSource = styleTags({
  SectionName: tags.heading,
  PropertyName: tags.propertyName,
  TypeName: tags.typeName,
  'String StringName': tags.string,
  Escape: tags.escape,
  Boolean: tags.bool,
  Null: tags.null,
  Number: tags.number,
  Color: tags.color,
  Comment: tags.lineComment,
  '=': tags.definitionOperator,
  ', :': tags.separator,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '( )': tags.paren,
})
