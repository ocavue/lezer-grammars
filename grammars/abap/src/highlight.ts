import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const abapHighlighting: NodePropSource = styleTags({
  Keyword: tags.keyword,
  Comment: tags.lineComment,
  'VariableName FieldSymbol': tags.variableName,
  'InlineDeclaration/VariableName DefinitionName/VariableName DefinitionName/FieldSymbol':
    tags.definition(tags.variableName),
  Pragma: tags.meta,
  'String TemplateText "|"': tags.string,
  Escape: tags.escape,
  Number: tags.number,
  'AssignOp Operator Selector': tags.operator,
  '"(" ")"': tags.paren,
  '"[" "]"': tags.squareBracket,
  '"{" "}"': tags.brace,
  '"." "," ":"': tags.separator,
})
