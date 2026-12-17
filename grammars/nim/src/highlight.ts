import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const nimHighlighting: NodePropSource = styleTags({
  'RoutineKeyword BindingKeyword TypeKeyword': tags.definitionKeyword,
  ImportKeyword: tags.moduleKeyword,
  ControlKeyword: tags.controlKeyword,
  Keyword: tags.keyword,
  WordOperator: tags.operatorKeyword,
  Operator: tags.operator,
  Dot: tags.derefOperator,
  'Property!': tags.propertyName,
  'CallExpression/VariableName': tags.function(tags.variableName),
  'VariableName QuotedIdentifier': tags.variableName,
  'Definition!': tags.definition(tags.variableName),
  'TypeDefinition!': tags.definition(tags.typeName),
  Comment: tags.comment,
  DocComment: tags.docComment,
  String: tags.string,
  Character: tags.character,
  Number: tags.number,
  Boolean: tags.bool,
  Nil: tags.null,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '"{." ".}"': tags.meta,
  '"," ";"': tags.separator,
})
