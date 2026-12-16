import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const graphqlHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'query mutation subscription fragment on schema extend scalar type interface implements union enum input directive repeatable':
    tags.keyword,
  'true false': tags.bool,
  null: tags.null,
  StringValue: tags.string,
  'Description/StringValue': tags.docString,
  Escape: tags.escape,
  IntValue: tags.integer,
  FloatValue: tags.float,
  'EnumValue EnumValue/Name': tags.atom,
  'Variable Variable/Name': tags.variableName,
  'Field/Name Alias/Name': tags.propertyName,
  'Argument/Name ObjectField/Name': tags.propertyName,
  'FragmentName/Name': tags.labelName,
  'NamedType/Name': tags.typeName,
  'Directive/Name DirectiveDefinition/Name': tags.macroName,
  '"@"': tags.macroName,
  'DirectiveLocation/Name': tags.atom,
  'OperationDefinition/Name': tags.definition(tags.variableName),
  'ScalarTypeDefinition/Name ObjectTypeDefinition/Name InterfaceTypeDefinition/Name UnionTypeDefinition/Name EnumTypeDefinition/Name InputObjectTypeDefinition/Name':
    tags.typeName,
  'ScalarTypeExtension/Name ObjectTypeExtension/Name InterfaceTypeExtension/Name UnionTypeExtension/Name EnumTypeExtension/Name InputObjectTypeExtension/Name':
    tags.typeName,
  'FieldDefinition/Name InputValueDefinition/Name': tags.definition(tags.propertyName),
  '"$"': tags.variableName,
  '":" "=" "!" "&" "|"': tags.operator,
  '"..."': tags.punctuation,
  ',': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
