import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const odinHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'PackageKeyword ImportKeyword ProcKeyword AggregateKeyword Keyword': tags.keyword,
  'ControlKeyword ReturnKeyword': tags.controlKeyword,
  VariableName: tags.variableName,
  VariableDefinition: tags.definition(tags.variableName),
  'CallExpression/VariableName': tags.function(tags.variableName),
  PropertyName: tags.propertyName,
  TypeName: tags.typeName,
  Directive: tags.meta,
  'Attribute/VariableName "@"': tags.attributeName,
  'String RawString': tags.string,
  Rune: tags.character,
  Boolean: tags.bool,
  Nil: tags.null,
  Number: tags.number,
  'Operator "?" Define AssignDefine "$"': tags.operator,
  '"," ";" ":" "."': tags.punctuation,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
})
