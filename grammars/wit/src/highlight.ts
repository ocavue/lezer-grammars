import type { NodePropSource } from '@lezer/common'
import { styleTags, tags } from '@lezer/highlight'

export const witHighlighting: NodePropSource = styleTags({
  LineComment: tags.lineComment,
  'BlockComment!': tags.blockComment,
  'Keyword Accessor': tags.keyword,
  Name: tags.namespace,
  'Attribute/Name': tags.meta,
  'PrimitiveType TypeName': tags.typeName,
  FunctionName: tags.function(tags.variableName),
  VariableName: tags.variableName,
  Property: tags.propertyName,
  'Version Number': tags.number,
  String: tags.string,
  '"{" "}"': tags.brace,
  '"(" ")"': tags.paren,
  '"<" ">"': tags.angleBracket,
  '":" ";" "," "." "/"': tags.separator,
  '"@"': tags.meta,
  '"=" "->" "_"': tags.operator,
})
