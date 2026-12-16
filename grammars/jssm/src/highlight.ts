import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const jssmHighlighting: NodePropSource = styleTags({
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  'Keyword ArrangePosition': tags.keyword,
  'State Identifier': tags.variableName,
  PropertyName: tags.propertyName,
  'String Action License': tags.string,
  'Version Number Probability Duration Unit Offset': tags.number,
  Boolean: tags.bool,
  Color: tags.color,
  URL: tags.url,
  'Arrow GroupOp SpreadOp': tags.operator,
  ': ;': tags.separator,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
