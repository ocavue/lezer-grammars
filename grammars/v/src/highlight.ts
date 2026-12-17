import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const vHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  'Attribute CompileTime Directive': tags.meta,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  'Quote StringContent RawString': tags.string,
  Rune: tags.character,
  'Escape FormatSpec': tags.escape,
  'InterpolationStart InterpolationEnd SimpleInterpolation': tags.special(tags.brace),
  Number: tags.number,
  Boolean: tags.bool,
  None: tags.null,
  TypeName: tags.typeName,
  FunctionName: tags.function(tags.definition(tags.variableName)),
  VariableName: tags.variableName,
  'VariableBinding/VariableName': tags.definition(tags.variableName),
  'CallExpression/VariableName': tags.function(tags.variableName),
  'PropertyName/VariableName': tags.propertyName,
  'Define Operator Bang Question': tags.operator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  'ParameterList/VariableName': tags.definition(tags.variableName),
  '{ }': tags.brace,
  '"," ";" ":" "."': tags.punctuation,
})
