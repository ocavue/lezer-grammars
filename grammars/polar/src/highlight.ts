import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const polarHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'if new cut forall print debug type actor resource on': tags.keyword,
  'or and not in matches mod rem': tags.operatorKeyword,
  VariableName: tags.variableName,
  FunctionName: tags.function(tags.variableName),
  PropertyName: tags.propertyName,
  TypeName: tags.typeName,
  Boolean: tags.bool,
  String: tags.string,
  Number: tags.number,
  CompareOp: tags.compareOperator,
  'AddOp MultiplyOp "*"': tags.arithmeticOperator,
  '"=" ":=" "?="': tags.operator,
  '.': tags.derefOperator,
  ', ; :': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
