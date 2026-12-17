import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const splunkHighlighting: NodePropSource = styleTags({
  Comment: tags.blockComment,
  'LimitLabel CommandName Keyword SearchKeyword': tags.keyword,
  LogicOp: tags.logicOperator,
  Field: tags.propertyName,
  'CallExpression/Field': tags.function(tags.variableName),
  String: tags.string,
  Number: tags.number,
  'Address Time': tags.literal,
  Macro: tags.macroName,
  'Path Glob Suffix Star': tags.special(tags.string),
  Pattern: tags.special(tags.string),
  Placeholder: tags.variableName,
  Variable: tags.variableName,
  CompareOp: tags.compareOperator,
  'Sign Multiply "/" "%" "." "^"': tags.arithmeticOperator,
  '"!" "|" "?"': tags.operator,
  ',': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
})
