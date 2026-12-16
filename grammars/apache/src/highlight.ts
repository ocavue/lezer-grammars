import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const apacheHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  DirectiveName: tags.keyword,
  TagName: tags.tagName,
  '"<" "</" ">"': tags.angleBracket,
  Variable: tags.variableName,
  'StringContent String/"\\"" String/"\'"': tags.string,
  Escape: tags.escape,
  'Regex/Text Regex/String/StringContent': tags.regexp,
  Number: tags.number,
  Boolean: tags.bool,
  TestOperator: tags.operator,
  FlagName: tags.attributeName,
  FlagValue: tags.attributeValue,
  '"[" "]"': tags.squareBracket,
  '","': tags.separator,
  '"="': tags.definitionOperator,
})
