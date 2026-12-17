import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const qmlHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  Identifier: tags.variableName,
  'ModuleName/Identifier': tags.namespace,
  'EnumMember/Identifier': tags.constant(tags.variableName),
  TypeName: tags.typeName,
  PropertyName: tags.propertyName,
  'Signal/PropertyName Method/PropertyName': tags.function(tags.definition(tags.propertyName)),
  VariableDefinition: tags.definition(tags.variableName),
  'Number Version': tags.number,
  String: tags.string,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '< >': tags.angleBracket,
  '@': tags.meta,
  '.': tags.derefOperator,
  '= - "..."': tags.operator,
  ': ; ,': tags.separator,
})
