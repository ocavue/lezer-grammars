import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const ronHighlighting: NodePropSource = styleTags({
  Comment: tags.comment,
  'AttributeName ExtensionName Enable "#" "!"': tags.meta,
  TypeName: tags.typeName,
  PropertyName: tags.propertyName,
  Boolean: tags.bool,
  Number: tags.number,
  'String RawString': tags.string,
  'Byte Char': tags.character,
  '".." "..=" "="': tags.operator,
  '"," ":"': tags.separator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
