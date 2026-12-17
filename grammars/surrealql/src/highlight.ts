import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const surrealqlHighlighting: NodePropSource = styleTags({
  'Select Let Relate Define Return FunctionKeyword Keyword': tags.keyword,
  TypeName: tags.typeName,
  'Identifier QuotedIdentifier': tags.variableName,
  'Property/Identifier Property/QuotedIdentifier Property/Keyword Property/TypeName Lookup/Identifier Lookup/QuotedIdentifier':
    tags.propertyName,
  'CallExpression/Identifier FunctionName Generator': tags.function(tags.variableName),
  'RecordId/Identifier RecordId/QuotedIdentifier': tags.typeName,
  RecordKey: tags.literal,
  'Parameter LastIndex': tags.special(tags.variableName),
  'Number Duration': tags.number,
  String: tags.string,
  Bool: tags.bool,
  Null: tags.null,
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'Operator Range Wildcard Arrow': tags.operator,
  'Colon ";" "," "."': tags.punctuation,
  '( )': tags.paren,
  '{ }': tags.brace,
  '[ ]': tags.squareBracket,
})
