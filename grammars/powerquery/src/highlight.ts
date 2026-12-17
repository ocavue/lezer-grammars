import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const powerqueryHighlighting: NodePropSource = styleTags({
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  'section shared let in each if then else try otherwise catch error type': tags.keyword,
  'optional nullable table function': tags.typeName,
  'as is meta and or not': tags.operatorKeyword,
  VariableName: tags.variableName,
  VariableDefinition: tags.definition(tags.variableName),
  PropertyName: tags.propertyName,
  TypeName: tags.typeName,
  Builtin: tags.standard(tags.variableName),
  String: tags.string,
  Number: tags.number,
  Null: tags.null,
  Boolean: tags.bool,
  '"+" "-" "*" "/" "&"': tags.arithmeticOperator,
  '"=" "<>" "<" ">" "<=" ">="': tags.compareOperator,
  '"=>" "!" "@" "?" "??" ".." "..."': tags.operator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
  ',': tags.separator,
  ';': tags.punctuation,
})
