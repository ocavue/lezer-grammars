import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const prismaHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'datasource generator model enum type view': tags.definitionKeyword,
  'BlockName/Identifier': tags.definition(tags.typeName),
  'TypeName/Identifier': tags.typeName,
  'Unsupported/Identifier': tags.typeName,
  'FieldName/Identifier KeyName/Identifier': tags.propertyName,
  'EnumValue/Identifier': tags.propertyName,
  'ArgumentName/Identifier': tags.propertyName,
  'FunctionName/Identifier': tags.function(tags.variableName),
  'Value/Identifier': tags.variableName,
  'AttributeName BlockAttributeName': tags.meta,
  String: tags.string,
  Escape: tags.escape,
  Number: tags.number,
  Boolean: tags.bool,
  '"?"': tags.operator,
  '"="': tags.definitionOperator,
  '":"': tags.punctuation,
  '","': tags.separator,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
  '"(" ")"': tags.paren,
})
