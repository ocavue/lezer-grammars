import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const llvmHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'Define Declare TypeKeyword Attributes': tags.definitionKeyword,
  'Opcode TailKind Keyword': tags.keyword,
  'TypeName NamedType': tags.typeName,
  'TypeDefinition/LocalName': tags.definition(tags.typeName),
  LocalName: tags.variableName,
  GlobalName: tags.variableName,
  'Signature/GlobalName': tags.function(tags.variableName),
  Property: tags.propertyName,
  Label: tags.labelName,
  'DebugName Metadata AttributeGroup Comdat "!"': tags.meta,
  Constant: tags.atom,
  Number: tags.number,
  String: tags.string,
  '=': tags.definitionOperator,
  '"*" "|" "..."': tags.operator,
  ',': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '< >': tags.angleBracket,
})
