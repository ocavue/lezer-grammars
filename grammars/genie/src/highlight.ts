import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const genieHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'Keyword ControlKeyword Modifier': tags.keyword,
  'TypeName BuiltinType': tags.typeName,
  FunctionName: tags.definition(tags.function(tags.variableName)),
  VariableDefinition: tags.definition(tags.variableName),
  'PropertyDefinition FieldName': tags.definition(tags.propertyName),
  VariableName: tags.variableName,
  'CallExpression/VariableName': tags.function(tags.variableName),
  Property: tags.propertyName,
  'String RawString Character': tags.string,
  Number: tags.number,
  Boolean: tags.bool,
  Null: tags.null,
  Directive: tags.meta,
  Operator: tags.operator,
  '.': tags.derefOperator,
  ': , ;': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
