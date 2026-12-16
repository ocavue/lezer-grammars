import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const kustoHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'Keyword ProjectVariant ExpandKeyword JoinType Side': tags.keyword,
  VariableName: tags.variableName,
  'CallExpression/VariableName': tags.function(tags.variableName),
  Definition: tags.definition(tags.variableName),
  TypeName: tags.typeName,
  PropertyName: tags.propertyName,
  String: tags.string,
  Boolean: tags.bool,
  Null: tags.null,
  'Number Duration TypedLiteral': tags.number,
  'Minus AddOp Star ProductOp': tags.arithmeticOperator,
  'CompareOp EqualOp TildeOp NegativeOp NotBetween InOp': tags.compareOperator,
  Pipe: tags.operator,
  AssignOp: tags.definitionOperator,
  '"." ".."': tags.derefOperator,
  '"," ";" ":"': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
