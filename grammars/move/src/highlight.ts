import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const moveHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  Label: tags.labelName,
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'Name VariableName': tags.variableName,
  'ConstantDeclaration/Name': tags.constant(tags.variableName),
  'FunctionName CallExpression/Path/Name': tags.function(tags.variableName),
  'TypeName Ability/Name StructExpression/Path/Name': tags.typeName,
  PropertyName: tags.propertyName,
  Number: tags.number,
  Boolean: tags.bool,
  String: tags.string,
  'Attribute!': tags.meta,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
  '"," ";" ":" "::" "." "@"': tags.punctuation,
  '"!" "=" "=>" "+" "-" "*" "/" "%" "<<" ShiftRight ShiftAssign "+=" "-=" "*=" "/=" "%=" "|=" "&=" "^=" "<<=" "&" "^" "|" "==" "!=" "<" ">" "<=" ">=" "&&" "||" ".."':
    tags.operator,
})
