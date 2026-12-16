import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const gnHighlighting: NodePropSource = styleTags({
  Comment: tags.lineComment,
  'if else': tags.controlKeyword,
  Boolean: tags.bool,
  Integer: tags.integer,
  VariableName: tags.variableName,
  FunctionName: tags.function(tags.variableName),
  Property: tags.propertyName,
  String: tags.string,
  Escape: tags.escape,
  '"$" "${" Interpolation/"}"': tags.special(tags.brace),
  '"=" "+=" "-="': tags.definitionOperator,
  '"+" "-"': tags.arithmeticOperator,
  '"!" "&&" "||"': tags.logicOperator,
  '"==" "!=" "<" ">" "<=" ">="': tags.compareOperator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  'Block/"{" Block/"}"': tags.brace,
  '","': tags.separator,
  '"."': tags.derefOperator,
})
