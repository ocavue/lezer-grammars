import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const hjsonHighlighting: NodePropSource = styleTags({
  PropertyName: tags.propertyName,
  String: tags.string,
  Number: tags.number,
  'True False': tags.bool,
  Null: tags.null,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  '{ }': tags.brace,
  '[ ]': tags.squareBracket,
  ', :': tags.separator,
})
