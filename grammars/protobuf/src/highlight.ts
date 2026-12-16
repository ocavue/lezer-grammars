import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const protobufHighlighting: NodePropSource = styleTags({
  'export local syntax edition package import weak public option message enum service rpc returns stream oneof map group extend extensions reserved to max optional required repeated':
    tags.keyword,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  'String "\\"" "\'"': tags.string,
  Escape: tags.escape,
  Number: tags.number,
  'TypeName/Identifier': tags.typeName,
  'Message/Identifier Enum/Identifier Service/Identifier': tags.definition(tags.typeName),
  'Field/Identifier MapField/Identifier Group/Identifier Oneof/Identifier': tags.definition(
    tags.propertyName,
  ),
  'EnumValue/Identifier': tags.propertyName,
  'Rpc/Identifier': tags.definition(tags.variableName),
  'Package/FullName/Identifier': tags.namespace,
  'OptionName/Identifier FieldName/Identifier ExtensionName/Identifier': tags.propertyName,
  'Reserved/Identifier': tags.propertyName,
  'Constant/Identifier': tags.atom,
  'OptionName/FullName/Identifier': tags.propertyName,
  '=': tags.definitionOperator,
  '. "/"': tags.derefOperator,
  ', ; :': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '< >': tags.angleBracket,
  '- +': tags.arithmeticOperator,
})
