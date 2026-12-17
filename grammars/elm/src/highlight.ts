import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const elmHighlighting: NodePropSource = styleTags({
  'module import exposing as port effect where type alias infix': tags.definitionKeyword,
  'if then else let in case of': tags.controlKeyword,
  Definition: tags.definition(tags.variableName),
  'VariableName "_"': tags.variableName,
  'ModuleName! TypeName': tags.typeName,
  PropertyName: tags.propertyName,
  Number: tags.number,
  'String Character Shader': tags.string,
  Boolean: tags.bool,
  LineComment: tags.lineComment,
  BlockComment: tags.blockComment,
  'Operator "-" "::" "->" "=" "|" ":" "\\\\" ".."': tags.operator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
  '"," "."': tags.separator,
})
