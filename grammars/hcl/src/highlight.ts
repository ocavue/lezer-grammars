import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const hclHighlighting: NodePropSource = styleTags({
  'for in if else endif endfor': tags.controlKeyword,
  'BlockType BlockType/for BlockType/in BlockType/if': tags.keyword,
  LabelName: tags.labelName,
  'PropertyName PropertyName/for PropertyName/in PropertyName/if': tags.propertyName,
  VariableName: tags.variableName,
  FunctionName: tags.function(tags.variableName),
  Number: tags.number,
  BooleanLiteral: tags.bool,
  Null: tags.null,
  'String TemplateContent': tags.string,
  Heredoc: tags.string,
  'HeredocStart HeredocEnd': tags.labelName,
  Escape: tags.escape,
  '"${" "%{"': tags.special(tags.brace),
  Comment: tags.lineComment,
  BlockComment: tags.blockComment,
  '"=" ":"': tags.definitionOperator,
  '"+" "-" "*" "/" "%" "!" "==" "!=" ">" ">=" "<" "<=" "&&" "||" "?" "=>" "..." "~"': tags.operator,
  '"." "::"': tags.derefOperator,
  '","': tags.separator,
  '( )': tags.paren,
  '[ ]': tags.squareBracket,
  '{ }': tags.brace,
})
