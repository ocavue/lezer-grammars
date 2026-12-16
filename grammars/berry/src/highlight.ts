import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const berryHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  'def class static var': tags.definitionKeyword,
  'if elif else end do while for return break continue try except raise': tags.controlKeyword,
  'as import': tags.moduleKeyword,
  VariableName: tags.variableName,
  VariableDefinition: tags.definition(tags.variableName),
  Property: tags.propertyName,
  'true false': tags.bool,
  nil: tags.null,
  Number: tags.number,
  'StringLiteral FormatString': tags.string,
  '"+" "-" "*" "/" "%" "<<" ">>" "&" "^" "|" ".." "<" ">" "<=" ">=" "==" "!=" "&&" "||" "!" "~" "?" "->"':
    tags.operator,
  '"=" ":=" "+=" "-=" "*=" "/=" "%=" "&=" "|=" "^=" "<<=" ">>="': tags.definitionOperator,
  '.': tags.derefOperator,
  ', ; :': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
