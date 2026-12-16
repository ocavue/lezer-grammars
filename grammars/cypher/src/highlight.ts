import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const cypherHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  Keyword: tags.keyword,
  VariableName: tags.variableName,
  PropertyName: tags.propertyName,
  Label: tags.typeName,
  'FunctionName! ProcedureName!': tags.function(tags.variableName),
  Parameter: tags.special(tags.variableName),
  Boolean: tags.bool,
  Null: tags.null,
  Number: tags.number,
  String: tags.string,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '"," ";"': tags.separator,
  '"."': tags.derefOperator,
  '":" "|" "&" ".." "<-" "->" "+=" "=" "<>" "!=" "<" ">" "<=" ">=" "=~" "+" "-" "*" "/" "%" "^" "||"':
    tags.operator,
})
