import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const aplHighlighting: NodePropSource = styleTags({
  'Comment Hashbang': tags.lineComment,
  VariableName: tags.variableName,
  SystemName: tags.standard(tags.variableName),
  Argument: tags.special(tags.variableName),
  Namespace: tags.namespace,
  EmptyVector: tags.literal,
  Number: tags.number,
  String: tags.string,
  PrimitiveFunction: tags.standard(tags.function(tags.variableName)),
  'Operator "."': tags.operator,
  Assignment: tags.definitionOperator,
  'Keyword Branch "∇"': tags.controlKeyword,
  'Diamond ";" ":"': tags.separator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
