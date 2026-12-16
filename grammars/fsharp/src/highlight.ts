import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'
export const highlighting: NodePropSource = styleTags({
  'AndKeyword LetKeyword TypeKeyword ModuleKeyword MemberKeyword ValKeyword OpenKeyword MatchKeyword IfKeyword HandlerKeyword LoopKeyword Keyword':
    tags.keyword,
  'Hash Operator Arrow Bar Equal Colon': tags.operator,
  'Dot "," ";"': tags.punctuation,
  Boolean: tags.bool,
  Null: tags.null,
  Comment: tags.comment,
  String: tags.string,
  Character: tags.character,
  Number: tags.number,
  'Property/VariableName Property/TypeName': tags.propertyName,
  VariableName: tags.variableName,
  'TypeName TypeVariable': tags.typeName,
  Directive: tags.meta,
  '"(" ")"': tags.paren,
  '"[" "]" "[|" "|]" "[<" AttributeEnd': tags.squareBracket,
  '"{" "}"': tags.brace,
})
