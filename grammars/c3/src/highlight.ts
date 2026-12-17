import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const c3Highlighting: NodePropSource = styleTags({
  LineComment: tags.lineComment,
  'BlockComment DocComment': tags.blockComment,
  'Keyword DirectiveKeyword': tags.keyword,
  'PrimitiveType TypeName': tags.typeName,
  'VariableName HashName Namespace': tags.variableName,
  'Member/VariableName NestedMember/VariableName': tags.propertyName,
  'MacroName FunctionName': tags.function(tags.variableName),
  CompileTimeName: tags.special(tags.variableName),
  Constant: tags.constant(tags.variableName),
  Number: tags.number,
  'String Character': tags.string,
  Boolean: tags.bool,
  Null: tags.null,
  'Operator "*" "?" "=" "=>" "<" ">"': tags.operator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
  '"," ";" ":" "::" "."': tags.punctuation,
})
