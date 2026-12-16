import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const regHighlighting: NodePropSource = styleTags({
  Header: tags.meta,
  Comment: tags.lineComment,
  'KeyPath LegacyPath': tags.heading,
  'PropertyName "@"': tags.propertyName,
  'String LegacyString': tags.string,
  'DwordType HexType': tags.typeName,
  'Number Byte': tags.integer,
  Continuation: tags.escape,
  '"="': tags.definitionOperator,
  '"-"': tags.operator,
  '":" ","': tags.separator,
  '[ ]': tags.squareBracket,
  '( )': tags.paren,
})
