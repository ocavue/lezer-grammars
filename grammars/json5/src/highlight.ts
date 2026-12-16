import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const json5Highlighting: NodePropSource = styleTags({
  String: tags.string,
  Number: tags.number,
  'True False': tags.bool,
  PropertyName: tags.propertyName,
  Null: tags.null,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  ', :': tags.separator,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
