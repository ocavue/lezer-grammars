import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const jsonnetHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'String BlockString': tags.string,
  Number: tags.number,
  VariableName: tags.variableName,
  VariableDefinition: tags.definition(tags.variableName),
  PropertyName: tags.propertyName,
  'true false': tags.bool,
  null: tags.null,
  'self super Root': tags.self,
  'local function tailstrict import importbin importstr': tags.keyword,
  'if then else for assert error': tags.controlKeyword,
  'in Visibility ":" "=" "+" "-" "*" "/" "%" "!" "~" "<<" ">>" "<" "<=" ">" ">=" "==" "!=" "&" "|" "^" "&&" "||"':
    tags.operator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  '"." "," ";"': tags.separator,
})
