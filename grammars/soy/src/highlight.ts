import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const soyHighlighting: NodePropSource = styleTags({
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  'Keyword Command': tags.keyword,
  'Identifier VariableName': tags.variableName,
  'Attribute/Identifier Property': tags.propertyName,
  'Directive/Identifier CallExpression/Identifier': tags.function(tags.variableName),
  TypeName: tags.typeName,
  'String LiteralText': tags.string,
  Boolean: tags.bool,
  Null: tags.null,
  Number: tags.number,
  '"{" "}" "/}"': tags.brace,
  '"(" ")"': tags.paren,
  '"[" "]" "?["': tags.squareBracket,
  '"," ";" ":"': tags.separator,
  '"." "?."': tags.derefOperator,
  '"..." "<<" ">>" "&" "^" "=" "|" "!" "-" "+" "*" "/" "%" "<" "<=" ">" ">=" "==" "!=" "===" "!==" "&&" "||" "??" "?"':
    tags.operator,
})
